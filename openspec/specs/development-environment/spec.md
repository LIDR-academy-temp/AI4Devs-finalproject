# development-environment Specification

## Purpose

Permite poner en marcha ScubaLog en un equipo de desarrollo de forma reproducible, comprobar su calidad y evitar que se versionen secretos.

## Requirements

### Requirement: Puesta en marcha desde una copia limpia
El proyecto SHALL poder instalarse y arrancarse en local, a partir de una copia limpia del repositorio, siguiendo solo los pasos y comandos documentados.

#### Scenario: Primera puesta en marcha
- **WHEN** un desarrollador con los requisitos previos instalados sigue los pasos documentados en una copia limpia
- **THEN** la base de datos, el servidor y la interfaz web quedan en marcha
- **AND** la página de inicio se abre en el navegador

### Requirement: Base de datos local persistente
El proyecto SHALL proporcionar una base de datos local que se arranca con un comando y conserva sus datos entre paradas y arranques.

#### Scenario: Reinicio de la base de datos
- **GIVEN** una base de datos local con datos
- **WHEN** se detiene y se vuelve a arrancar
- **THEN** los datos siguen estando

### Requirement: Configuración obligatoria comprobada
El servidor SHALL negarse a arrancar si falta o no es válido un valor de configuración obligatorio, e indicar cuál es.

#### Scenario: Falta un valor obligatorio
- **WHEN** se arranca el servidor sin la dirección de la base de datos
- **THEN** el arranque falla con un mensaje que nombra el valor que falta

### Requirement: Comprobaciones de calidad
El proyecto SHALL ofrecer comandos en la raíz para comprobar tipos, lint, formato, pruebas y construcción, y cada uno SHALL terminar con error cuando encuentra un problema.

#### Scenario: Proyecto correcto
- **WHEN** se ejecuta la comprobación completa sobre el proyecto recién creado
- **THEN** termina sin errores

#### Scenario: Problema detectado
- **WHEN** se ejecuta una comprobación sobre un código con un error de los que revisa
- **THEN** el comando termina con error e indica dónde está

#### Scenario: Documentación intacta
- **WHEN** se aplica el formato automático
- **THEN** no cambian la documentación de producto, las especificaciones ni el entregable del curso

### Requirement: Secretos y ficheros generados fuera del repositorio
El repositorio MUST excluir los ficheros con configuración local o secretos, las imágenes subidas, las dependencias y los resultados generados.

#### Scenario: Configuración local
- **WHEN** un desarrollador crea su fichero de configuración local y ejecuta el proyecto y sus pruebas
- **THEN** ese fichero, las dependencias y los resultados generados no aparecen como cambios por versionar

#### Scenario: Fichero de ejemplo
- **WHEN** un desarrollador busca qué valores debe configurar
- **THEN** encuentra un fichero de ejemplo versionado que los enumera y no contiene secretos reales
