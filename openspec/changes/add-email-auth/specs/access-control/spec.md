# Spec Delta

## Purpose

Define qué se puede ver en ScubaLog con y sin sesión, adónde se lleva a quien no la tiene y cómo vuelve, tras identificarse, a la pantalla que quería abrir.

## ADDED Requirements

### Requirement: Contenido solo con sesión
Toda pantalla y todo dato de la aplicación MUST requerir una sesión válida (RF-7, RNF-7). Solo SHALL poder usarse sin sesión las pantallas de inicio de sesión y de registro, el aviso de página no encontrada y las excepciones que defina otra especificación, como la vista previa pública de RF-46.

#### Scenario: Visitante en una pantalla de la aplicación
- **GIVEN** un visitante sin sesión
- **WHEN** abre la página de inicio u otra pantalla de la aplicación
- **THEN** no ve su contenido y se le lleva al inicio de sesión, con la opción de registrarse

#### Scenario: Petición de datos sin sesión
- **WHEN** llega al servidor, sin sesión válida, una petición de datos que requiere sesión
- **THEN** el servidor la rechaza como no autenticada y no devuelve ningún dato

#### Scenario: Sesión caducada
- **GIVEN** un buceador cuya sesión ha caducado
- **WHEN** intenta ver contenido
- **THEN** no lo ve y se le pide iniciar sesión de nuevo

#### Scenario: Dirección que no existe
- **GIVEN** un buceador con sesión o un visitante sin ella
- **WHEN** abre una dirección de la aplicación que no existe
- **THEN** ve el aviso de página no encontrada con un enlace al inicio

### Requirement: Vuelta a la pantalla de destino
Cuando se lleva a alguien al inicio de sesión porque no tiene sesión o porque ha caducado, el sistema SHALL llevarlo, tras entrar o registrarse, a la pantalla que intentaba abrir o en la que estaba (HU-10 CA-3, HU-79 CA-6). El destino MUST ser una pantalla de la propia aplicación.

#### Scenario: Visitante que intentó abrir una pantalla
- **GIVEN** un visitante al que se llevó al inicio de sesión al intentar abrir una pantalla de la aplicación
- **WHEN** inicia sesión
- **THEN** llega a esa pantalla

#### Scenario: Registro tras intentar abrir una pantalla
- **GIVEN** un visitante al que se llevó al inicio de sesión al intentar abrir una pantalla de la aplicación
- **WHEN** pasa al registro y crea su cuenta
- **THEN** llega a esa pantalla

#### Scenario: Sesión caducada en una pantalla
- **GIVEN** un buceador cuya sesión ha caducado mientras estaba en una pantalla de la aplicación
- **WHEN** vuelve a iniciar sesión
- **THEN** regresa a esa pantalla

#### Scenario: Destino externo
- **WHEN** alguien abre el inicio de sesión con un destino que apunta fuera de la aplicación
- **THEN** tras entrar se le lleva a la página de inicio de la aplicación, no a ese destino

### Requirement: Nada de la cuenta anterior tras caducar
Cuando una sesión caduca o se cierra, lo que estaba sin guardar MUST perderse. Quien inicie sesión después en ese dispositivo MUST NOT ver nada de lo que la cuenta anterior dejó sin guardar (HU-79 CA-5, CA-8).

#### Scenario: Entra otra persona
- **GIVEN** un dispositivo en el que ha caducado la sesión de un buceador que tenía un formulario a medias
- **WHEN** inicia sesión allí otra cuenta
- **THEN** no ve nada de lo que la anterior dejó a medias

#### Scenario: Formulario a medias
- **GIVEN** un buceador rellenando un formulario cuya sesión ha caducado
- **WHEN** intenta enviarlo y vuelve a iniciar sesión
- **THEN** lo que había escrito sin guardar se ha perdido
