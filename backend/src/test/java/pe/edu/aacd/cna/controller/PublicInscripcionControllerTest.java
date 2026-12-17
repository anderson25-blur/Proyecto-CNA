package pe.edu.aacd.cna.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import pe.edu.aacd.cna.dto.response.IdentidadResponse;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.dto.response.InstitucionEducativaResponse;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.GlobalExceptionHandler;
import pe.edu.aacd.cna.service.ConvocatoriaService;
import pe.edu.aacd.cna.service.IdentidadService;
import pe.edu.aacd.cna.service.InscripcionPublicaService;
import pe.edu.aacd.cna.service.InstitucionEducativaService;
import pe.edu.aacd.cna.service.ProgramaEstudioService;

@ExtendWith(MockitoExtension.class)
class PublicInscripcionControllerTest {

    @Mock
    private IdentidadService identidadService;
    @Mock
    private InscripcionPublicaService inscripcionPublicaService;
    @Mock
    private ProgramaEstudioService programaEstudioService;
    @Mock
    private ConvocatoriaService convocatoriaService;
    @Mock
    private InstitucionEducativaService institucionEducativaService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();
        PublicInscripcionController controller = new PublicInscripcionController(
                identidadService,
                inscripcionPublicaService,
                programaEstudioService,
                convocatoriaService,
                institucionEducativaService
        );
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .setValidator(validator)
                .build();
    }

    @Test
    void rechazaFichaConDniYCelularInvalidos() throws Exception {
        mockMvc.perform(post("/api/public/inscripciones")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "dni": "12",
                                  "nombres": "",
                                  "apellidos": "",
                                  "institucionEducativaId": null,
                                  "celular": "123",
                                  "programaId": null
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.dni").exists())
                .andExpect(jsonPath("$.fieldErrors.celular").exists())
                .andExpect(jsonPath("$.fieldErrors.institucionEducativaId").exists());
    }

    @Test
    void consultaIdentidadCuandoElDniTieneOchoDigitos() throws Exception {
        when(identidadService.consultar("45678912")).thenReturn(new IdentidadResponse(
                "45678912", "ANA LUCIA", "QUISPE ROJAS", "QUISPE", "ROJAS", true,
                "Identidad recuperada desde RENIEC."
        ));

        mockMvc.perform(get("/api/public/identidad/45678912"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verificado").value(true))
                .andExpect(jsonPath("$.nombres").value("ANA LUCIA"));
    }

    @Test
    void informaCuandoElDniNoCumpleElFormato() throws Exception {
        when(identidadService.consultar("123")).thenThrow(
                new BusinessRuleException("El DNI debe tener exactamente 8 dígitos.")
        );

        mockMvc.perform(get("/api/public/identidad/123"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.message").value("El DNI debe tener exactamente 8 dígitos."));
    }

    @Test
    void buscaInstitucionesEducativasEnElCatalogo() throws Exception {
        when(institucionEducativaService.buscarActivas("Jorge")).thenReturn(List.of(
                new InstitucionEducativaResponse(
                        10L, "1234567", "0", "123456", "I.E. Jorge Basadre",
                        "Educación secundaria", "Pública de gestión directa",
                        "Junín", "Huancayo", "Huancayo"
                )
        ));

        mockMvc.perform(get("/api/public/instituciones").param("termino", "Jorge"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(10))
                .andExpect(jsonPath("$[0].nombre").value("I.E. Jorge Basadre"));
    }

    @Test
    void registraLaFichaPublicaConInstitucionSeleccionada() throws Exception {
        when(inscripcionPublicaService.registrar(any())).thenReturn(new InscripcionResponse(
                8L, "CNA-000008", "14/12/2026 10:00", "REGISTRADA", "45678912",
                "Ana Lucía", "Quispe Rojas", "I.E. Santa Isabel", 10L, "956412378",
                3L, "Computación e Informática", 1L, "CNA 2026-I"
        ));

        mockMvc.perform(post("/api/public/inscripciones")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "dni": "45678912",
                                  "nombres": "Ana Lucía",
                                  "apellidos": "Quispe Rojas",
                                  "institucionEducativaId": 10,
                                  "celular": "956412378",
                                  "programaId": 3
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.codigo").value("CNA-000008"))
                .andExpect(jsonPath("$.institucionEducativaId").value(10));
    }
}
