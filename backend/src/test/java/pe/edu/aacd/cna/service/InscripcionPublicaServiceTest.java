package pe.edu.aacd.cna.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import pe.edu.aacd.cna.dto.request.InscripcionPublicaRequest;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.entity.Convocatoria;
import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.InstitucionEducativa;
import pe.edu.aacd.cna.entity.Postulante;
import pe.edu.aacd.cna.entity.ProgramaEstudio;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.DuplicateResourceException;
import pe.edu.aacd.cna.mapper.InscripcionMapper;
import pe.edu.aacd.cna.repository.ConvocatoriaRepository;
import pe.edu.aacd.cna.repository.InscripcionRepository;
import pe.edu.aacd.cna.repository.InstitucionEducativaRepository;
import pe.edu.aacd.cna.repository.PostulanteRepository;
import pe.edu.aacd.cna.repository.ProgramaEstudioRepository;
import pe.edu.aacd.cna.repository.specification.InscripcionSpecification;
import pe.edu.aacd.cna.service.impl.InscripcionPublicaServiceImpl;

@ExtendWith(MockitoExtension.class)
class InscripcionPublicaServiceTest {

    @Mock
    private PostulanteRepository postulanteRepository;
    @Mock
    private ProgramaEstudioRepository programaEstudioRepository;
    @Mock
    private ConvocatoriaRepository convocatoriaRepository;
    @Mock
    private InscripcionRepository inscripcionRepository;
    @Mock
    private InstitucionEducativaRepository institucionRepository;

    private InscripcionPublicaService service;

    @BeforeEach
    void setUp() {
        service = new InscripcionPublicaServiceImpl(
                postulanteRepository,
                programaEstudioRepository,
                convocatoriaRepository,
                inscripcionRepository,
                institucionRepository,
                new InscripcionMapper()
        );
    }

    @Test
    void registraInscripcionCuandoLaConvocatoriaYLosCatalogosEstanVigentes() {
        when(convocatoriaRepository.findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA))
                .thenReturn(Optional.of(convocatoriaVigente()));
        when(programaEstudioRepository.findById(3L)).thenReturn(Optional.of(programaActivo()));
        when(institucionRepository.findById(20L)).thenReturn(Optional.of(institucionActiva()));
        when(postulanteRepository.findByDni("45678912")).thenReturn(Optional.empty());
        when(postulanteRepository.save(any(Postulante.class))).thenAnswer(invocation -> {
            Postulante postulante = invocation.getArgument(0);
            postulante.setId(15L);
            return postulante;
        });
        when(inscripcionRepository.save(any(Inscripcion.class))).thenAnswer(invocation -> {
            Inscripcion inscripcion = invocation.getArgument(0);
            inscripcion.setId(8L);
            return inscripcion;
        });

        InscripcionResponse response = service.registrar(solicitud());

        assertEquals("CNA-000008", response.codigo());
        assertEquals("45678912", response.dni());
        assertEquals(EstadoInscripcion.REGISTRADA.name(), response.estado());
        assertEquals("Computación e Informática", response.programa());
        assertEquals("CNA 2026-I", response.convocatoria());
        assertEquals("I.E. Santa Isabel", response.colegio());
        assertEquals(20L, response.institucionEducativaId());
    }

    @Test
    void rechazaCelularRepetitivo() {
        InscripcionPublicaRequest solicitud = new InscripcionPublicaRequest(
                "45678912", "Ana Lucía", "Quispe Rojas", 20L, "999999999", 3L
        );

        BusinessRuleException ex = assertThrows(BusinessRuleException.class, () -> service.registrar(solicitud));

        assertEquals(
                "Ingrese un número de celular peruano válido (no se permiten números repetitivos o de prueba)",
                ex.getMessage()
        );
        verify(inscripcionRepository, never()).save(any());
        verify(postulanteRepository, never()).save(any());
    }

    @Test
    void rechazaDniDuplicadoEnLaMismaConvocatoria() {
        Postulante postulante = new Postulante();
        postulante.setId(15L);
        postulante.setDni("45678912");
        when(convocatoriaRepository.findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA))
                .thenReturn(Optional.of(convocatoriaVigente()));
        when(programaEstudioRepository.findById(3L)).thenReturn(Optional.of(programaActivo()));
        when(institucionRepository.findById(20L)).thenReturn(Optional.of(institucionActiva()));
        when(postulanteRepository.findByDni("45678912")).thenReturn(Optional.of(postulante));
        when(inscripcionRepository.existsByPostulanteIdAndConvocatoriaId(15L, 1L)).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> service.registrar(solicitud()));
        verify(inscripcionRepository, never()).save(any());
    }

    @Test
    void rechazaCuandoNoHayConvocatoriaActiva() {
        when(convocatoriaRepository.findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA))
                .thenReturn(Optional.empty());

        assertThrows(BusinessRuleException.class, () -> service.registrar(solicitud()));
    }

    @Test
    void rechazaProgramaInactivo() {
        ProgramaEstudio programa = programaActivo();
        programa.setEstado(false);
        when(convocatoriaRepository.findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA))
                .thenReturn(Optional.of(convocatoriaVigente()));
        when(programaEstudioRepository.findById(3L)).thenReturn(Optional.of(programa));

        BusinessRuleException ex = assertThrows(BusinessRuleException.class, () -> service.registrar(solicitud()));
        assertEquals("El programa de estudio seleccionado no está disponible.", ex.getMessage());
    }

    @Test
    void rechazaInstitucionEducativaInactiva() {
        InstitucionEducativa institucion = institucionActiva();
        institucion.setActivo(false);
        when(convocatoriaRepository.findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA))
                .thenReturn(Optional.of(convocatoriaVigente()));
        when(programaEstudioRepository.findById(3L)).thenReturn(Optional.of(programaActivo()));
        when(institucionRepository.findById(20L)).thenReturn(Optional.of(institucion));

        BusinessRuleException ex = assertThrows(BusinessRuleException.class, () -> service.registrar(solicitud()));
        assertEquals("La institución educativa seleccionada no está activa en el padrón.", ex.getMessage());
        verify(postulanteRepository, never()).save(any());
    }

    @Test
    void rechazaInscripcionFueraDelPeriodo() {
        Convocatoria convocatoria = convocatoriaVigente();
        convocatoria.setFechaFin(LocalDate.now().minusDays(1));
        when(convocatoriaRepository.findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA))
                .thenReturn(Optional.of(convocatoria));

        assertThrows(BusinessRuleException.class, () -> service.registrar(solicitud()));
    }

    @Test
    void escapaComodinesLikeAntesDeArmarElPatron() {
        assertEquals("\\%admin\\_", InscripcionSpecification.escapeLike("%admin_"));
        assertEquals("a\\\\b", InscripcionSpecification.escapeLike("a\\b"));
    }

    @Test
    void laListaBlancaRechazaOrdenamientosInyectados() {
        assertThrows(BusinessRuleException.class,
                () -> InscripcionSpecification.ordenar("fecha; drop table inscripciones", "desc"));
        assertThrows(BusinessRuleException.class,
                () -> InscripcionSpecification.ordenar("postulante.dni", "desc"));
        assertThrows(BusinessRuleException.class,
                () -> InscripcionSpecification.ordenar("fecha", "desc; delete"));
        assertEquals("postulante.apellidos", InscripcionSpecification.ordenar("apellidos", "asc").iterator().next().getProperty());
    }

    private InscripcionPublicaRequest solicitud() {
        return new InscripcionPublicaRequest(
                "45678912",
                "Ana Lucía",
                "Quispe Rojas",
                20L,
                "956412378",
                3L
        );
    }

    private Convocatoria convocatoriaVigente() {
        Convocatoria convocatoria = new Convocatoria();
        convocatoria.setId(1L);
        convocatoria.setNombre("CNA 2026-I");
        convocatoria.setFechaInicio(LocalDate.now().minusDays(10));
        convocatoria.setFechaFin(LocalDate.now().plusDays(30));
        convocatoria.setEstado(EstadoConvocatoria.ACTIVA);
        return convocatoria;
    }

    private ProgramaEstudio programaActivo() {
        ProgramaEstudio programa = new ProgramaEstudio();
        programa.setId(3L);
        programa.setNombre("Computación e Informática");
        programa.setEstado(true);
        return programa;
    }

    private InstitucionEducativa institucionActiva() {
        InstitucionEducativa institucion = new InstitucionEducativa();
        institucion.setId(20L);
        institucion.setCodigoModular("0123456");
        institucion.setAnexo("0");
        institucion.setCodigoLocal("000123");
        institucion.setNombre("I.E. Santa Isabel");
        institucion.setActivo(true);
        return institucion;
    }
}
