package pe.edu.aacd.cna.config;

import org.apache.catalina.connector.Connector;
import org.springframework.boot.web.embedded.tomcat.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * App Service (Java SE) sondea el puerto 80 aunque la aplicación use {@code SERVER_PORT=8080}.
 * Dentro de Azure se abre también el 80. En local no existe {@code WEBSITE_SITE_NAME} y no se abre.
 */
@Configuration
public class AzureListenPortConfig {

    @Bean
    public WebServerFactoryCustomizer<TomcatServletWebServerFactory> puertoSondaAzure() {
        return factory -> {
            if (System.getenv("WEBSITE_SITE_NAME") == null || factory.getPort() == 80) {
                return;
            }
            Connector sonda = new Connector(TomcatServletWebServerFactory.DEFAULT_PROTOCOL);
            sonda.setPort(80);
            factory.addAdditionalTomcatConnectors(sonda);
        };
    }
}
