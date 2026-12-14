# ResiGest Web – Módulo de Gestión de Residentes

**Evidencia:** GA7-220501096-AA3-EV01 – Codificación de módulos del software stand-alone, web y móvil
**Programa:** Tecnología en Análisis y Desarrollo de Software (ADSO) – SENA Regional Huila, Centro de Gestión y Desarrollo Sostenible Surcolombiano (Pitalito)
**Aprendiz:** Edwar Stiven Diaz Torres · **Ficha:** 3389005
**Instructor:** Manuel Dussan

Versión **web** del módulo de residentes de ResiGest (sistema de administración de propiedad horizontal: 17 torres, 272 apartamentos), construida con el framework **Spring Boot** y **Hibernate** (Spring Data JPA). Permite registrar, consultar, buscar, actualizar y eliminar residentes desde el navegador.

---

## 1. Tecnologías

| Elemento | Herramienta |
|---|---|
| Lenguaje | Java 21 (JDK) |
| Framework | Spring Boot 3.5 (Spring MVC + Tomcat embebido) |
| ORM / persistencia | Spring Data JPA con **Hibernate** |
| Vistas | Thymeleaf (HTML + CSS) |
| Validación | Bean Validation (Hibernate Validator) |
| Base de datos | MySQL / MariaDB (XAMPP) – base `resigest` |
| Gestión del proyecto | Apache Maven |
| IDE | Visual Studio Code (Extension Pack for Java) |
| Versionamiento | Git + GitHub |

## 2. Arquitectura (patrón MVC por capas)

```
Navegador ──GET/POST──► Controller ──► Service ──► Repository ──► Hibernate ──► MySQL
           ◄── HTML ───  (Thymeleaf)
```

```
src/main/java/co/edu/sena/resigest/
├── ResigestApplication.java      -> clase principal (@SpringBootApplication)
├── controller/                   -> ResidentController, HomeController (rutas GET y POST)
├── service/                      -> ResidentService (reglas de negocio, @Transactional)
├── repository/                   -> ResidentRepository, ApartmentRepository, TowerRepository (Spring Data JPA)
├── model/                        -> entidades JPA: Resident, Apartment, Tower + enums
├── dto/                          -> ResidentForm (datos del formulario con validaciones)
└── exception/                    -> BusinessException
src/main/resources/
├── application.properties        -> conexión a la BD y configuración de Hibernate
├── templates/                    -> vistas Thymeleaf (lista, formulario, layout)
└── static/css/styles.css         -> estilos con la paleta de ResiGest
database/resigest.sql             -> script de la base de datos (tablas + datos de prueba)
```

## 3. De JDBC (AA2) a Hibernate (AA3)

| Tarea | Con JDBC (evidencia AA2-EV01) | Con Spring Boot + Hibernate (esta evidencia) |
|---|---|---|
| Conexión | Clase `DatabaseConnection` con `DriverManager` | `application.properties`; Spring crea la conexión |
| Mapeo tabla ↔ clase | Manual con `ResultSet.getString(...)` | Anotaciones `@Entity`, `@Table`, `@Column`, `@ManyToOne` |
| INSERT / UPDATE / DELETE | SQL escrito a mano con `PreparedStatement` | `repository.save()` y `deleteById()`; Hibernate genera el SQL |
| Consultas | SQL con `JOIN` | JPQL con `@Query` y consultas derivadas del nombre del método |
| Transacciones | No se manejaban | `@Transactional` (rollback automático si hay error) |
| Interfaz | Consola | Página web (Thymeleaf) |

## 4. Funcionalidades y rutas (GET / POST)

| Método | Ruta | Acción | Operación |
|---|---|---|---|
| GET | `/residentes` | Lista de residentes + tarjetas de resumen | Consulta |
| GET | `/residentes?buscar=texto` | Búsqueda por nombre o documento | Consulta |
| GET | `/residentes/nuevo` | Formulario de registro | — |
| POST | `/residentes` | Registrar residente | Inserción |
| GET | `/residentes/{id}/editar` | Formulario con los datos actuales | Consulta |
| POST | `/residentes/{id}` | Guardar cambios | Actualización |
| POST | `/residentes/{id}/eliminar` | Eliminar (con confirmación) | Eliminación |

**Validaciones** (en el servidor): campos obligatorios, tipo de documento (CC/CE/TI/PA), celular de 10 dígitos que empieza por 3, formato de correo, torre 1–17, apartamento 101–404, documento no repetido y apartamento existente.

## 5. Estándares de codificación aplicados

| Elemento | Convención | Ejemplos |
|---|---|---|
| Paquetes | minúsculas, dominio invertido | `co.edu.sena.resigest.controller` |
| Clases | PascalCase, sustantivos; sufijo según la capa | `ResidentController`, `ResidentService`, `ResidentRepository` |
| Métodos | camelCase, inician con verbo | `listResidents()`, `createResident()`, `findApartment()` |
| Variables y atributos | camelCase, descriptivos | `searchText`, `towerNumber`, `bindingResult` |
| Constantes | MAYÚSCULAS_CON_GUION_BAJO | `VIEW_LIST`, `REDIRECT_LIST` |
| Tablas/columnas SQL | snake_case | `residente`, `numero_documento` |
| Comentarios | Javadoc en clases y métodos; comentarios en línea en la lógica | todas las clases |

## 6. Cómo ejecutar

1. Iniciar **MySQL** en XAMPP.
2. Si la base `resigest` no existe, ejecutar `database/resigest.sql` (MySQL Workbench o phpMyAdmin).
3. Revisar usuario y clave en `src/main/resources/application.properties` (XAMPP: `root` sin clave).
4. Abrir la carpeta del proyecto en **Visual Studio Code** (con *Extension Pack for Java*). Esperar a que descargue las dependencias de Maven.
5. Ejecutar `ResigestApplication.java` con el botón **Run**, o en la terminal: `mvn spring-boot:run`
6. Abrir en el navegador: **http://localhost:8080**

En la consola se ven las sentencias SQL que genera Hibernate (`spring.jpa.show-sql=true`).

## 7. Control de versiones (Git + GitHub)

**Repositorio:** https://github.com/hambretiktok-ops/resigest-web

Estrategia de ramas: `main` (estable), `develop` (integración) y `feature/*` (cada funcionalidad).

```bash
git init
git add .gitignore pom.xml README.md
git commit -m "chore: estructura inicial del proyecto Spring Boot"
git branch -M main
git checkout -b develop
git checkout -b feature/residentes-web
git add .
git commit -m "feat(residentes): modulo web de residentes con Spring Boot e Hibernate"
git checkout develop
git merge feature/residentes-web
git checkout main
git merge develop
git tag v1.0.0
git remote add origin https://github.com/hambretiktok-ops/resigest-web.git
git push -u origin main
git push origin develop feature/residentes-web --tags
```

## 8. Pruebas (v1.1.0 – GA7-220501096-AA3-EV02)

Nuevo campo **Fecha de ingreso** y validaciones reforzadas. Si la base ya existe, ejecutar
`database/actualizacion_v1.1.0.sql` (el script de pruebas también lo hace).

Con MariaDB y la aplicación en ejecución, abrir `pruebas/EJECUTAR_PRUEBAS.bat`
(o `npm install`, `npx playwright-core install ffmpeg` y `npm run pruebas`).
Genera los pantallazos, el video, el documento Word y el ZIP de entrega.
