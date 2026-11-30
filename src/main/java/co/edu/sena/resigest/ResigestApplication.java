package co.edu.sena.resigest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Clase principal de ResiGest Web.
 *
 * La anotacion @SpringBootApplication activa la configuracion automatica de Spring Boot:
 * levanta el servidor Tomcat embebido, configura Hibernate (JPA) con los datos de
 * application.properties y busca los componentes (@Controller, @Service, repositorios)
 * dentro del paquete co.edu.sena.resigest y sus subpaquetes.
 *
 * @author Edwar Stiven Diaz Torres
 */
@SpringBootApplication
public class ResigestApplication {

    public static void main(String[] args) {
        SpringApplication.run(ResigestApplication.class, args);
    }
}
