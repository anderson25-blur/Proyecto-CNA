package pe.edu.aacd.cna.config;

import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.entity.Convocatoria;
import pe.edu.aacd.cna.entity.ProgramaEstudio;
import pe.edu.aacd.cna.entity.Usuario;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;
import pe.edu.aacd.cna.entity.enums.RolUsuario;
import pe.edu.aacd.cna.repository.ConvocatoriaRepository;
import pe.edu.aacd.cna.repository.ProgramaEstudioRepository;
import pe.edu.aacd.cna.repository.UsuarioRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger LOGGER = LoggerFactory.getLogger(DataInitializer.class);

    private final ProgramaEstudioRepository programaEstudioRepository;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            ProgramaEstudioRepository programaEstudioRepository,
            ConvocatoriaRepository convocatoriaRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.programaEstudioRepository = programaEstudioRepository;
        this.convocatoriaRepository = convocatoriaRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        sembrarProgramas();
        sembrarConvocatoria();
        sembrarUsuarios();
        LOGGER.info(
                "Datos iniciales CNA verificados: {} programas, {} convocatorias, {} usuarios.",
                programaEstudioRepository.count(),
                convocatoriaRepository.count(),
                usuarioRepository.count()
        );
    }

    private void sembrarProgramas() {
        crearPrograma(
                "Computación e Informática",
                "Formación tecnológica en desarrollo de software, redes y soporte de sistemas de información."
        );
        crearPrograma(
                "Administración de Empresas",
                "Gestión organizacional, emprendimiento y procesos administrativos para el sector productivo."
        );
        crearPrograma(
                "Enfermería Técnica",
                "Cuidado integral de la persona, promoción de la salud y apoyo asistencial en servicios de salud."
        );
        crearPrograma(
                "Contabilidad",
                "Registro contable, tributación y análisis financiero para organizaciones públicas y privadas."
        );
        crearPrograma(
                "Mecánica Automotriz",
                "Diagnóstico, mantenimiento y reparación de sistemas automotrices."
        );
    }

    private void crearPrograma(String nombre, String descripcion) {
        if (programaEstudioRepository.findByNombreIgnoreCase(nombre).isPresent()) {
            return;
        }
        ProgramaEstudio programa = new ProgramaEstudio();
        programa.setNombre(nombre);
        programa.setDescripcion(descripcion);
        programa.setEstado(true);
        programaEstudioRepository.save(programa);
    }

    private void sembrarConvocatoria() {
        if (convocatoriaRepository.existsByNombreIgnoreCase("CNA 2026-I")) {
            return;
        }
        Convocatoria convocatoria = new Convocatoria();
        convocatoria.setNombre("CNA 2026-I");
        convocatoria.setFechaInicio(LocalDate.of(2026, 1, 5));
        convocatoria.setFechaFin(LocalDate.of(2027, 3, 31));
        convocatoria.setEstado(EstadoConvocatoria.ACTIVA);
        convocatoriaRepository.save(convocatoria);
    }

    private void sembrarUsuarios() {
        crearUsuario("admin", "AdminCna2026*", RolUsuario.ROLE_ADMIN);
        crearUsuario("operador", "OperadorCna2026*", RolUsuario.ROLE_OPERADOR);
        crearUsuario("consulta", "ConsultaCna2026*", RolUsuario.ROLE_CONSULTA);
    }

    private void crearUsuario(String username, String rawPassword, RolUsuario rol) {
        if (usuarioRepository.findByUsuario(username).isPresent()) {
            return;
        }
        Usuario usuario = new Usuario();
        usuario.setUsuario(username);
        usuario.setPassword(passwordEncoder.encode(rawPassword));
        usuario.setRol(rol);
        usuario.setEstado(true);
        usuarioRepository.save(usuario);
    }
}
