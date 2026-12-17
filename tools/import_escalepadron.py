#!/usr/bin/env python3
"""Convierte el ZIP oficial del padrón ESCALE a un SQL de carga idempotente.

Soporta DBF, XLSX y CSV dentro del ZIP. No consulta ni modifica bases de datos:
solo genera un archivo SQL que debe revisarse y ejecutarse explícitamente.
"""

from __future__ import annotations

import argparse
import csv
import io
import re
import sys
import tempfile
import unicodedata
import zipfile
from pathlib import Path
from typing import Iterable


FIELDS = [
    "codigo_modular", "anexo", "codigo_local", "codigo_institucion", "nombre",
    "nivel_modalidad", "forma_atencion", "tipo_gestion", "dependencia",
    "estado_padron", "direccion", "localidad", "centro_poblado",
    "area_geografica", "departamento", "provincia", "distrito", "ubigeo",
    "ugel", "activo",
]

ALIASES = {
    "codigo_modular": {"CODMOD", "CODIGOMODULAR", "CODMODULAR"},
    "anexo": {"ANEXO", "NUMANEXO", "NUMERODEANEXO"},
    "codigo_local": {"CODLOCAL", "CODIGOLOCAL", "CODLOCAL EDUCATIVO"},
    "codigo_institucion": {"CODINST", "CODIGO INSTITUCION", "CODINSTITUCION"},
    "nombre": {"CENEDU", "NOMBRE", "NOMBREIE", "NOMBREDELAIE", "NOMBRESERVICIO", "NOMBREDELSERVICIO"},
    "nivel_modalidad": {"DNIVMOD", "NIVMOD", "NIVELMODALIDAD", "NIVELMODALIDADDELSERVICIO"},
    "forma_atencion": {"DFORMA", "FORMA", "FORMAATENCION"},
    "tipo_gestion": {"DGESTION", "GESTION", "TIPODEGESTION", "TIPOGESTION"},
    "dependencia": {"DDEPEND", "DEPENDENCIA"},
    "estado_padron": {"ESTADO", "DESTADO", "ESTADODELSERVICIO", "ESTADOPADRON"},
    "direccion": {"DIRCEN", "DIRECCION", "DIRECCIONDELLOCAL"},
    "localidad": {"LOCALIDAD", "DLOCALIDAD"},
    "centro_poblado": {"CENTROPOBLADO", "CENPOB", "CCPP", "NOMBRECENTROPOBLADO"},
    "area_geografica": {"AREAGEOGRAFICA", "AREACENSAL", "DAREA", "AREA"},
    "departamento": {"DEPARTAMENTO", "DDEPARTAMENTO"},
    "provincia": {"PROVINCIA", "DPROVINCIA"},
    "distrito": {"DISTRITO", "DDISTRITO"},
    "ubigeo": {"CODGEO", "UBIGEO", "CODIGOUBIGEO", "CODIGOUBICACIONGEOGRAFICA"},
    "ugel": {"DUGEL", "NOMBREUGEL", "NOMBREDELADREOUGEL", "UGEL"},
}


def normalizar_cabecera(value: object) -> str:
    text = unicodedata.normalize("NFKD", str(value or ""))
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return re.sub(r"[^A-Z0-9]", "", text.upper())


def mapa_columnas(headers: Iterable[object]) -> dict[str, int]:
    normalized = [normalizar_cabecera(h) for h in headers]
    found: dict[str, int] = {}
    for target, aliases in ALIASES.items():
        variants = {normalizar_cabecera(a) for a in aliases}
        for index, header in enumerate(normalized):
            if header in variants:
                found[target] = index
                break
    return found


def puntuar(headers: Iterable[object]) -> tuple[int, dict[str, int]]:
    mapping = mapa_columnas(headers)
    required = {"codigo_modular", "anexo", "codigo_local", "nombre"}
    score = len(required.intersection(mapping))
    return score, mapping


def valor(row: Iterable[object], mapping: dict[str, int], field: str) -> str:
    index = mapping.get(field)
    if index is None:
        return ""
    values = list(row)
    if index >= len(values) or values[index] is None:
        return ""
    return str(values[index]).strip()


def limpiar_codigo(value: str, width: int, default: str = "") -> str:
    text = value.strip()
    if not text:
        text = default
    # Excel can store numeric-looking codes and remove their leading zeroes.
    if text.endswith(".0") and text[:-2].isdigit():
        text = text[:-2]
    if text.isdigit():
        text = text.zfill(width)
    return text[:width]


def es_activo(value: str) -> bool:
    state = normalizar_cabecera(value)
    if not state:
        return False
    return state in {"ACTIVO", "ACTIVA", "1", "A", "VIGENTE", "ENFUNCIONAMIENTO"}


def limitar(value: str, length: int) -> str:
    return value.strip()[:length] if value.strip() else ""


def normalizar_registro(row: Iterable[object], mapping: dict[str, int]) -> dict[str, object] | None:
    record = {
        "codigo_modular": limpiar_codigo(valor(row, mapping, "codigo_modular"), 7),
        "anexo": limpiar_codigo(valor(row, mapping, "anexo"), 2, "0"),
        "codigo_local": limpiar_codigo(valor(row, mapping, "codigo_local"), 6),
        "codigo_institucion": limitar(valor(row, mapping, "codigo_institucion"), 20),
        "nombre": limitar(valor(row, mapping, "nombre"), 250),
        "nivel_modalidad": limitar(valor(row, mapping, "nivel_modalidad"), 100),
        "forma_atencion": limitar(valor(row, mapping, "forma_atencion"), 100),
        "tipo_gestion": limitar(valor(row, mapping, "tipo_gestion"), 100),
        "dependencia": limitar(valor(row, mapping, "dependencia"), 100),
        "estado_padron": limitar(valor(row, mapping, "estado_padron"), 30),
        "direccion": limitar(valor(row, mapping, "direccion"), 250),
        "localidad": limitar(valor(row, mapping, "localidad"), 150),
        "centro_poblado": limitar(valor(row, mapping, "centro_poblado"), 150),
        "area_geografica": limitar(valor(row, mapping, "area_geografica"), 60),
        "departamento": limitar(valor(row, mapping, "departamento"), 100),
        "provincia": limitar(valor(row, mapping, "provincia"), 100),
        "distrito": limitar(valor(row, mapping, "distrito"), 100),
        "ubigeo": limpiar_codigo(valor(row, mapping, "ubigeo"), 6),
        "ugel": limitar(valor(row, mapping, "ugel"), 150),
        "activo": es_activo(valor(row, mapping, "estado_padron")),
    }
    if not all(record[key] for key in ("codigo_modular", "codigo_local", "nombre")):
        return None
    if not record["anexo"]:
        record["anexo"] = "0"
    return record


def leer_csv(data: bytes):
    decoded = None
    for encoding in ("utf-8-sig", "cp1252", "latin-1"):
        try:
            decoded = data.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    if decoded is None:
        raise ValueError("No se pudo decodificar el CSV.")
    sample = decoded[:8192]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;|\t")
    except csv.Error:
        dialect = csv.excel
        dialect.delimiter = ";"
    reader = csv.reader(io.StringIO(decoded), dialect)
    rows = list(reader)
    best = None
    for index, row in enumerate(rows[:15]):
        score, mapping = puntuar(row)
        if best is None or score > best[0]:
            best = (score, mapping, index, row)
    if best is None or best[0] < 4:
        raise ValueError("No se encontraron las columnas obligatorias en el CSV.")
    _, mapping, header_index, headers = best
    return headers, rows[header_index + 1:], mapping


def leer_xlsx(data: bytes):
    try:
        from openpyxl import load_workbook
    except ImportError as exc:
        raise RuntimeError("Falta openpyxl. Instale las dependencias indicadas en docs/catalogo_escalepadron.md.") from exc

    workbook = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    best = None
    for sheet in workbook.worksheets:
        for row_index, row in enumerate(sheet.iter_rows(min_row=1, max_row=15, values_only=True), start=1):
            values = list(row)
            score, mapping = puntuar(values)
            if best is None or score > best[0]:
                best = (score, mapping, sheet.title, row_index, values)
    if best is None or best[0] < 4:
        workbook.close()
        raise ValueError("No se encontraron las columnas obligatorias en las hojas XLSX.")
    _, mapping, sheet_name, header_index, headers = best
    sheet = workbook[sheet_name]
    rows = (list(row) for row in sheet.iter_rows(min_row=header_index + 1, values_only=True))
    return workbook, headers, rows, mapping


def leer_dbf(path: Path):
    try:
        from dbfread import DBF
    except ImportError as exc:
        raise RuntimeError("Falta dbfread. Instale las dependencias indicadas en docs/catalogo_escalepadron.md.") from exc
    table = DBF(str(path), encoding="cp1252", char_decode_errors="ignore", ignore_missing_memofile=True)
    headers = table.field_names
    score, mapping = puntuar(headers)
    if score < 4:
        raise ValueError(f"El DBF {path.name} no contiene las columnas principales del padrón.")
    rows = (list(record.values()) for record in table)
    return headers, rows, mapping


def sql_text(value: object) -> str:
    if value is None or value == "":
        return "NULL"
    text = str(value).replace("\\", "\\\\").replace("'", "''").replace("\x00", "")
    return "'" + text + "'"


def generar_sql(records: list[dict[str, object]], output: Path, fecha_padron: str, source: str) -> None:
    columns = FIELDS
    update_columns = [column for column in columns if column not in {"codigo_modular", "anexo", "codigo_local"}]
    with output.open("w", encoding="utf-8", newline="\n") as stream:
        stream.write("-- Importación de padrón de servicios educativos ESCALE.\n")
        stream.write(f"-- Archivo fuente: {source}\n")
        stream.write(f"-- Fecha de actualización del padrón: {fecha_padron}\n")
        stream.write("-- Verifique el contenido antes de ejecutar este script en MySQL.\n")
        stream.write("START TRANSACTION;\n")
        batch_size = 300
        for start in range(0, len(records), batch_size):
            batch = records[start:start + batch_size]
            stream.write(
                "INSERT INTO instituciones_educativas ("
                + ", ".join(columns)
                + ") VALUES\n"
            )
            values = []
            for record in batch:
                row_values = []
                for column in columns:
                    value = record[column]
                    row_values.append("1" if value is True else "0" if value is False else sql_text(value))
                values.append("(" + ", ".join(row_values) + ")")
            stream.write(",\n".join(values))
            stream.write("\nON DUPLICATE KEY UPDATE\n")
            stream.write(",\n".join(f"{column}=VALUES({column})" for column in update_columns))
            stream.write(";\n")
        stream.write("COMMIT;\n")


def main() -> int:
    parser = argparse.ArgumentParser(description="Genera un SQL de importación idempotente para el catálogo ESCALE.")
    parser.add_argument("zip", type=Path, help="ZIP oficial descargado desde ESCALE.")
    parser.add_argument("--output", type=Path, default=Path("catalogo_escalepadron.sql"))
    parser.add_argument("--fecha-padron", default="2026-12-03")
    args = parser.parse_args()

    if not args.zip.is_file():
        parser.error(f"No existe el archivo ZIP: {args.zip}")
    if not zipfile.is_zipfile(args.zip):
        parser.error("El archivo indicado no es un ZIP válido.")

    candidates = []
    with zipfile.ZipFile(args.zip) as archive, tempfile.TemporaryDirectory(prefix="escale-") as temp:
        members = [name for name in archive.namelist() if not name.endswith("/")]
        for member in members:
            suffix = Path(member).suffix.lower()
            if suffix not in {".dbf", ".xlsx", ".csv"}:
                continue
            data = archive.read(member)
            if suffix == ".dbf":
                extracted = Path(temp) / Path(member).name
                extracted.write_bytes(data)
                try:
                    headers, rows, mapping = leer_dbf(extracted)
                    score = puntuar(headers)[0]
                    candidates.append((score, member, headers, rows, mapping))
                except (ValueError, RuntimeError):
                    continue
            elif suffix == ".xlsx":
                try:
                    workbook, headers, rows, mapping = leer_xlsx(data)
                    score = puntuar(headers)[0]
                    candidates.append((score, member, headers, rows, mapping, workbook))
                except (ValueError, RuntimeError):
                    continue
            else:
                try:
                    headers, rows, mapping = leer_csv(data)
                    score = puntuar(headers)[0]
                    candidates.append((score, member, headers, rows, mapping))
                except ValueError:
                    continue

        if not candidates:
            raise SystemExit(
                "No se identificó una tabla de servicios con código modular, anexo, código local y nombre. "
                "Revise el contenido del ZIP y las columnas disponibles."
            )

        candidates.sort(key=lambda item: item[0], reverse=True)
        chosen = candidates[0]
        _, source, headers, rows, mapping = chosen[:5]
        unique: dict[tuple[str, str, str], dict[str, object]] = {}
        for row in rows:
            record = normalizar_registro(row, mapping)
            if record:
                key = (str(record["codigo_modular"]), str(record["anexo"]), str(record["codigo_local"]))
                unique[key] = record
        for candidate in candidates:
            if len(candidate) > 5 and candidate[5] is not None:
                candidate[5].close()

    records = list(unique.values())
    if not records:
        raise SystemExit("La tabla candidata no produjo registros válidos.")
    generar_sql(records, args.output, args.fecha_padron, source)
    activos = sum(1 for item in records if item["activo"])
    print(f"Tabla fuente: {source}")
    print(f"Registros únicos generados: {len(records)}")
    print(f"Servicios activos: {activos}")
    print(f"Servicios no activos: {len(records) - activos}")
    print(f"SQL generado: {args.output.resolve()}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, zipfile.BadZipFile, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        raise SystemExit(1)
