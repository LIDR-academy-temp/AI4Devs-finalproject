# Spec Delta

## Purpose

Fija cómo se elige el idioma de la interfaz en cada visita, cómo se cambia y cómo se recuerda, en el navegador para los visitantes y en la cuenta para quien tiene sesión.

## ADDED Requirements

### Requirement: Idioma de la primera visita
En la primera visita, sin una elección guardada, el idioma SHALL elegirse según el navegador: el primero de su lista de preferencias que sea español o inglés, en cualquier variante regional, e inglés si no hay ninguno o no declara ninguno. MUST NOT preguntarse antes, y SHALL elegirse igual sea cual sea la pantalla de entrada (RF-57, HU-70 CA-1 a CA-7, CA-10).

#### Scenario: Variantes regionales
- **WHEN** se abre la aplicación por primera vez con el navegador en español de México y, en otro navegador, en inglés británico
- **THEN** se ve en español en el primero y en inglés en el segundo

#### Scenario: Varios idiomas preferidos
- **WHEN** se abre la aplicación con el navegador en catalán y después español
- **THEN** se ve en español

#### Scenario: Ninguno admitido o sin idioma
- **WHEN** se abre la aplicación con el navegador solo en francés, o sin ningún idioma declarado
- **THEN** se ve en inglés

#### Scenario: Sea cual sea la entrada
- **WHEN** una persona entra por primera vez por el inicio de sesión, el registro, la recuperación de contraseña o un enlace compartido
- **THEN** el idioma se elige igual, sin preguntarle

### Requirement: Cambiar el idioma desde cualquier pantalla
Toda pantalla, con o sin sesión, SHALL tener a mano un selector de idioma con las opciones «Español» y «English», escritas así en cualquier idioma. Al elegir una, la interfaz SHALL pasar a ese idioma sin salir de la pantalla, conservando los filtros y lo escrito en un formulario, incluidas las imágenes elegidas (RF-56, HU-69 CA-1, CA-4 a CA-7, HU-70 CA-8).

#### Scenario: Cada idioma con su nombre
- **WHEN** una persona con la interfaz en inglés abre el selector
- **THEN** ve las opciones «Español» y «English»

#### Scenario: Sin perder el sitio
- **GIVEN** un buceador en el feed filtrado por Egipto y «arrecife»
- **WHEN** cambia el idioma
- **THEN** sigue en el feed con los mismos filtros y la interfaz en el otro idioma

#### Scenario: Formulario a medias
- **GIVEN** un buceador con el formulario de nueva inmersión a medias y dos fotos elegidas
- **WHEN** cambia el idioma
- **THEN** conserva lo escrito y las fotos, y los rótulos pasan al otro idioma

#### Scenario: Sin sesión
- **WHEN** un visitante en la pantalla de recuperar la contraseña cambia el idioma
- **THEN** la pantalla pasa a ese idioma

### Requirement: Selector accesible
El selector de idioma SHALL poder usarse con el teclado y con un lector de pantalla, SHALL indicar cuál está elegido y cada opción SHALL leerse con la pronunciación de su idioma (RNF-10, HU-69 CA-13).

#### Scenario: Con lector de pantalla
- **WHEN** una persona con lector de pantalla llega al selector
- **THEN** oye su nombre y cuál está elegido, «English» se pronuncia en inglés y «Español» en español, y puede cambiarlo con el teclado

### Requirement: El visitante lo recuerda en el navegador
El idioma que elige un visitante SHALL recordarse en ese navegador para sus siguientes visitas. Si el navegador no permite recordarlo de forma permanente, como en modo privado, SHALL mantenerse mientras dura la visita y la aplicación SHALL funcionar con normalidad (RF-56, HU-70 CA-9, CA-11).

#### Scenario: Se recuerda en el dispositivo
- **GIVEN** un visitante que cambió a español con el navegador en inglés
- **WHEN** vuelve otro día sin iniciar sesión en el mismo navegador
- **THEN** ve la aplicación en español

#### Scenario: Modo privado
- **WHEN** un visitante en modo privado cambia el idioma y recorre varias pantallas
- **THEN** todas aparecen en el idioma elegido mientras dura la visita

### Requirement: Idioma de la cuenta
Cada cuenta SHALL tener un idioma. Al registrarse, con email o con Google, la cuenta SHALL tomar el que se está usando. Al iniciar sesión SHALL mandar el de la cuenta. Al cerrar sesión, la aplicación SHALL seguir en el idioma que se estaba usando (RF-56, HU-69 CA-8 a CA-10).

#### Scenario: Al registrarse
- **GIVEN** un visitante con la interfaz en español
- **WHEN** se registra con email o con Google
- **THEN** su cuenta queda en español

#### Scenario: Manda la cuenta
- **GIVEN** un buceador con la cuenta en inglés ante la pantalla de entrada en español
- **WHEN** inicia sesión
- **THEN** ve la aplicación en inglés

#### Scenario: Al cerrar sesión
- **GIVEN** un buceador que usa la aplicación en inglés
- **WHEN** cierra sesión
- **THEN** la pantalla de entrada sigue en inglés

### Requirement: El cambio se guarda en la cuenta
Con sesión, cambiar el idioma SHALL guardarlo en la cuenta, de modo que se mantenga en las siguientes sesiones y en otros dispositivos. En otro dispositivo con la sesión abierta SHALL aplicarse la siguiente vez que cargue una pantalla, sin interrumpir lo que esté haciendo. Si no se puede guardar, SHALL avisarse y el idioma MUST NOT cambiar (RF-56, HU-69 CA-2, CA-3, CA-12, CA-14).

#### Scenario: Se recuerda
- **GIVEN** un buceador que cambió a español
- **WHEN** vuelve a entrar otro día, o inicia sesión en otro dispositivo
- **THEN** ve la aplicación en español

#### Scenario: Sesión abierta en otro dispositivo
- **GIVEN** un buceador con sesión en el móvil, escribiendo una inmersión, y en el ordenador
- **WHEN** cambia el idioma en el ordenador
- **THEN** el formulario del móvil no se interrumpe y la siguiente pantalla que carga el móvil aparece en el nuevo idioma

#### Scenario: Fallo al guardar
- **GIVEN** un buceador sin conexión
- **WHEN** elige el otro idioma
- **THEN** se le avisa de que no se ha podido cambiar y la interfaz sigue en el idioma anterior
