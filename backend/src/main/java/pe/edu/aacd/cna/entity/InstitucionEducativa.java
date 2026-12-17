package pe.edu.aacd.cna.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
        name = "instituciones_educativas",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_institucion_servicio_local",
                columnNames = {"codigo_modular", "anexo", "codigo_local"}
        ),
        indexes = {
                @Index(name = "idx_institucion_nombre", columnList = "nombre"),
                @Index(name = "idx_institucion_ubicacion", columnList = "departamento, provincia, distrito")
        }
)
public class InstitucionEducativa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "codigo_modular", nullable = false, length = 7)
    private String codigoModular;

    @Column(nullable = false, length = 2)
    private String anexo = "0";

    @Column(name = "codigo_local", nullable = false, length = 6)
    private String codigoLocal;

    @Column(name = "codigo_institucion", length = 20)
    private String codigoInstitucion;

    @Column(nullable = false, length = 250)
    private String nombre;

    @Column(name = "nivel_modalidad", length = 100)
    private String nivelModalidad;

    @Column(name = "forma_atencion", length = 100)
    private String formaAtencion;

    @Column(name = "tipo_gestion", length = 100)
    private String tipoGestion;

    @Column(length = 100)
    private String dependencia;

    @Column(name = "estado_padron", length = 30)
    private String estadoPadron;

    @Column(length = 250)
    private String direccion;

    @Column(length = 150)
    private String localidad;

    @Column(name = "centro_poblado", length = 150)
    private String centroPoblado;

    @Column(name = "area_geografica", length = 60)
    private String areaGeografica;

    @Column(length = 100)
    private String departamento;

    @Column(length = 100)
    private String provincia;

    @Column(length = 100)
    private String distrito;

    @Column(length = 6)
    private String ubigeo;

    @Column(length = 150)
    private String ugel;

    @Column(nullable = false)
    private boolean activo = true;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCodigoModular() {
        return codigoModular;
    }

    public void setCodigoModular(String codigoModular) {
        this.codigoModular = codigoModular;
    }

    public String getAnexo() {
        return anexo;
    }

    public void setAnexo(String anexo) {
        this.anexo = anexo;
    }

    public String getCodigoLocal() {
        return codigoLocal;
    }

    public void setCodigoLocal(String codigoLocal) {
        this.codigoLocal = codigoLocal;
    }

    public String getCodigoInstitucion() {
        return codigoInstitucion;
    }

    public void setCodigoInstitucion(String codigoInstitucion) {
        this.codigoInstitucion = codigoInstitucion;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getNivelModalidad() {
        return nivelModalidad;
    }

    public void setNivelModalidad(String nivelModalidad) {
        this.nivelModalidad = nivelModalidad;
    }

    public String getFormaAtencion() {
        return formaAtencion;
    }

    public void setFormaAtencion(String formaAtencion) {
        this.formaAtencion = formaAtencion;
    }

    public String getTipoGestion() {
        return tipoGestion;
    }

    public void setTipoGestion(String tipoGestion) {
        this.tipoGestion = tipoGestion;
    }

    public String getDependencia() {
        return dependencia;
    }

    public void setDependencia(String dependencia) {
        this.dependencia = dependencia;
    }

    public String getEstadoPadron() {
        return estadoPadron;
    }

    public void setEstadoPadron(String estadoPadron) {
        this.estadoPadron = estadoPadron;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
    }

    public String getLocalidad() {
        return localidad;
    }

    public void setLocalidad(String localidad) {
        this.localidad = localidad;
    }

    public String getCentroPoblado() {
        return centroPoblado;
    }

    public void setCentroPoblado(String centroPoblado) {
        this.centroPoblado = centroPoblado;
    }

    public String getAreaGeografica() {
        return areaGeografica;
    }

    public void setAreaGeografica(String areaGeografica) {
        this.areaGeografica = areaGeografica;
    }

    public String getDepartamento() {
        return departamento;
    }

    public void setDepartamento(String departamento) {
        this.departamento = departamento;
    }

    public String getProvincia() {
        return provincia;
    }

    public void setProvincia(String provincia) {
        this.provincia = provincia;
    }

    public String getDistrito() {
        return distrito;
    }

    public void setDistrito(String distrito) {
        this.distrito = distrito;
    }

    public String getUbigeo() {
        return ubigeo;
    }

    public void setUbigeo(String ubigeo) {
        this.ubigeo = ubigeo;
    }

    public String getUgel() {
        return ugel;
    }

    public void setUgel(String ugel) {
        this.ugel = ugel;
    }

    public boolean isActivo() {
        return activo;
    }

    public void setActivo(boolean activo) {
        this.activo = activo;
    }
}
