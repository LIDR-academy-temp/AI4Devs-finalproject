# Spec Delta

## Purpose

Define el comportamiento observable de la eliminación física confirmada de documentos STI desde el listado y la revisión, incluyendo autorización, confirmación, cancelación y resultados inciertos.

## ADDED Requirements

### Requirement: Acceso independiente a la eliminación
La interfaz SHALL mostrar la acción Eliminar como una opción independiente de Abrir y Descargar, obtenida únicamente de las opciones configuradas de la Botonera, y SHALL requerir una fila seleccionada.

#### Scenario: Documento seleccionado con opción disponible
- **WHEN** existe una fila seleccionada y la configuración existente incluye la opción Eliminar
- **THEN** la persona puede ejecutar Eliminar sin eliminar el documento automáticamente

#### Scenario: No existe selección
- **WHEN** la persona ejecuta Eliminar sin tener una fila seleccionada
- **THEN** la interfaz informa que debe seleccionar un documento y no realiza ninguna solicitud de eliminación

#### Scenario: Opción no disponible
- **WHEN** la configuración de Botonera no incluye Eliminar
- **THEN** la interfaz no ofrece la acción Eliminar

### Requirement: Revisión sin mutación
Al ejecutar Eliminar, el sistema SHALL abrir una pantalla de revisión y SHALL no ejecutar el borrado hasta recibir confirmación explícita posterior.

#### Scenario: Apertura de la revisión
- **WHEN** la persona selecciona Eliminar
- **THEN** se muestran el código, título, tipo, nombre de archivo, fechas, resumen y disponibilidad del documento sin modificar datos

#### Scenario: Archivo PDF disponible
- **WHEN** el archivo asociado existe y su formato es PDF
- **THEN** la revisión permite consultar su vista previa

#### Scenario: Archivo inexistente o formato no PDF
- **WHEN** no existe archivo asociado o el formato no admite vista previa
- **THEN** la interfaz indica el estado sin ofrecer descarga ni una apertura alternativa

### Requirement: Confirmación explícita
La revisión SHALL ofrecer Eliminar y Volver al listado, y SHALL requerir una confirmación de eliminación antes de enviar la mutación.

#### Scenario: Confirmar eliminación
- **WHEN** la persona pulsa Eliminar y confirma explícitamente
- **THEN** el sistema envía una única solicitud de eliminación

#### Scenario: Cancelar o volver
- **WHEN** la persona cancela la confirmación o pulsa Volver al listado
- **THEN** el sistema no envía ni solicita nuevamente una eliminación

### Requirement: Confirmación de éxito solo por el servidor
La interfaz SHALL informar éxito únicamente cuando el servidor confirme la eliminación física, y SHALL actualizar el listado luego de esa confirmación.

#### Scenario: Eliminación confirmada
- **WHEN** el servidor confirma la eliminación del registro y su archivo asociado
- **THEN** la interfaz informa éxito y elimina la fila del contexto visible del listado

#### Scenario: Documento inexistente
- **WHEN** el servidor indica que el documento ya no existe
- **THEN** la interfaz informa el estado sin afirmar que se realizó una eliminación exitosa no confirmada

### Requirement: Manejo seguro de errores e incertidumbre
La interfaz SHALL no afirmar éxito ni fracaso cuando una respuesta válida no permita determinar el resultado, y SHALL permitir actualizar el listado manualmente sin repetir automáticamente la operación.

#### Scenario: Respuesta perdida o dependencia no disponible
- **WHEN** ocurre un error de red o el resultado no puede ser confirmado
- **THEN** la interfaz muestra un estado incierto y ofrece comprobar el listado sin reintentar el borrado automáticamente

#### Scenario: Error del servidor
- **WHEN** el servidor devuelve un error controlado
- **THEN** la interfaz muestra un mensaje público comprensible en español sin exponer detalles técnicos

### Requirement: Seguridad y restricción de persistencia
El servidor SHALL exigir autenticación para la operación de eliminación y SHALL validar que el identificador sea positivo.

#### Scenario: Solicitud sin autenticación
- **WHEN** una solicitud no autenticada intenta eliminar
- **THEN** el mecanismo vigente rechaza la operación y no elimina datos

#### Scenario: Identificador inválido
- **WHEN** el código del documento no es un entero positivo
- **THEN** el servidor rechaza la solicitud sin ejecutar persistencia

#### Scenario: Autorización visual distinta de autorización efectiva
- **WHEN** una persona intenta llamar manualmente al servicio aunque no tenga visible la opción Eliminar
- **THEN** el servidor aplica los controles institucionales vigentes y no considera suficiente la ocultación de la interfaz

### Requirement: Eliminación física sin auditoría funcional
La operación SHALL eliminar físicamente el registro y su archivo asociado y SHALL no crear un registro funcional de auditoría del borrado.

#### Scenario: Eliminación exitosa
- **WHEN** el servidor confirma la operación física
- **THEN** el documento y su archivo dejan de estar disponibles y no se crea registro funcional de auditoría

#### Scenario: Operación parcial
- **WHEN** no puede confirmarse que el registro y el archivo fueron eliminados como un conjunto
- **THEN** el sistema no declara éxito y mantiene el resultado como pendiente de verificación
