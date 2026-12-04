# Spec Delta

## Purpose

Permite al buceador compartir sus inmersiones públicas por WhatsApp y Facebook, decidiendo él qué envía y a quién, sin exponer por error las que no son públicas.

## ADDED Requirements

### Requirement: Compartir por WhatsApp
En la ficha de una inmersión propia y pública, el buceador SHALL poder compartirla por WhatsApp. Se SHALL abrir WhatsApp, en la aplicación o en su versión web, con un mensaje preparado que lleva el título de la inmersión y su enlace. El buceador SHALL elegir el destinatario y poder cambiar el texto en WhatsApp. ScubaLog MUST NOT enviar nada por su cuenta ni acceder a sus contactos (RF-43, RF-45, HU-53 CA-1, CA-3 a CA-6).

#### Scenario: Compartir mi inmersión
- **GIVEN** un buceador en la ficha de su inmersión pública «Islas Medas»
- **WHEN** elige compartir por WhatsApp
- **THEN** se abre WhatsApp con el mensaje «Islas Medas» seguido del enlace a esa inmersión, listo para elegir a quién enviarlo

#### Scenario: Móvil y ordenador
- **WHEN** el buceador comparte por WhatsApp desde un ordenador sin la aplicación instalada
- **THEN** puede hacerlo con la versión web de WhatsApp

### Requirement: Compartir en Facebook
En la ficha de una inmersión propia y pública, el buceador SHALL poder compartirla en Facebook. Se SHALL abrir Facebook con el enlace listo para publicar, donde el buceador puede añadir su texto y decidir si publica. ScubaLog MUST NOT publicar por su cuenta ni pedir permisos sobre la cuenta de Facebook. Si el buceador no tiene sesión en Facebook, Facebook se la pide, y la sesión de ScubaLog MUST NOT perderse (RF-43, HU-54 CA-1, CA-3, CA-4, CA-6).

#### Scenario: Compartir mi inmersión
- **WHEN** un buceador en la ficha de su inmersión pública elige compartir en Facebook
- **THEN** se abre Facebook con el enlace listo para publicar, sin que ScubaLog pida ningún permiso

#### Scenario: Sin sesión en Facebook
- **GIVEN** un buceador que no ha entrado en Facebook
- **WHEN** elige compartir en Facebook, entra en Facebook y vuelve a ScubaLog
- **THEN** sigue con su sesión de ScubaLog

### Requirement: Solo dos redes y sin salir de la ficha
Las opciones de compartir SHALL ser exactamente WhatsApp y Facebook. Compartir SHALL abrirse en otra pestaña o en la aplicación correspondiente, de forma que, si el buceador cancela y vuelve, siga en la ficha (RF-43, R-8, HU-53 CA-7, HU-54 CA-2, CA-5).

#### Scenario: Solo dos redes
- **WHEN** un buceador ve las opciones de compartir
- **THEN** solo puede elegir WhatsApp o Facebook

#### Scenario: Cancela
- **GIVEN** un buceador que abre WhatsApp o Facebook para compartir
- **WHEN** no envía ni publica y vuelve a ScubaLog
- **THEN** sigue en la ficha

### Requirement: Aviso de lo que se verá
Junto a las opciones de compartir SHALL mostrarse, siempre visible y sin ventana de confirmación, un texto breve que indique que el título, la primera foto y el país se podrán ver sin tener cuenta (HU-56 CA-9).

#### Scenario: Aviso al compartir
- **WHEN** un buceador ve las opciones de compartir de su inmersión pública
- **THEN** lee junto a ellas que el título, la primera foto y el país se verán sin tener cuenta, sin tener que confirmar nada

### Requirement: Solo las propias y públicas
Las opciones de compartir MUST NOT ofrecerse en las inmersiones de otros ni en las privadas. En una inmersión propia privada SHALL explicarse que, para compartirla, tiene que ser pública. Al pasar a pública SHALL volver a ofrecerse (RF-43, RF-44, HU-53 CA-2, HU-55 CA-1, CA-3, CA-4).

#### Scenario: De otro
- **WHEN** un buceador abre la ficha de una inmersión pública de otro
- **THEN** no se ofrece compartirla

#### Scenario: Privada
- **WHEN** el autor abre la ficha de una inmersión suya privada
- **THEN** no se le ofrecen las opciones de compartir y ve que para compartirla tiene que ser pública

#### Scenario: Vuelve a ser compartible
- **GIVEN** una inmersión privada que su autor pasa a pública
- **WHEN** abre la ficha
- **THEN** ya puede compartirla

### Requirement: Comprobación en el momento de compartir
Al pulsar una opción de compartir, el sistema MUST comprobar en ese momento que la inmersión sigue siendo propia y pública. Si no lo es, MUST NOT abrirse la red social y SHALL explicarse por qué (HU-55 CA-5).

#### Scenario: Cambia con la ficha abierta
- **GIVEN** la ficha de una inmersión propia abierta en dos pestañas
- **WHEN** el autor la pasa a privada en una y pulsa compartir por WhatsApp en la otra
- **THEN** no se abre WhatsApp y se le explica que para compartirla tiene que ser pública

#### Scenario: Petición al servidor de una ajena
- **WHEN** se pide al servidor compartir una inmersión pública de otro
- **THEN** se rechaza y no se devuelve ningún enlace

### Requirement: Opciones accesibles
Las opciones de compartir SHALL poder usarse con el teclado y con un lector de pantalla, y SHALL indicar que se abren en otra ventana (RNF-10).

#### Scenario: Con lector de pantalla
- **WHEN** un buceador con lector de pantalla llega a las opciones
- **THEN** oye «Compartir por WhatsApp» y «Compartir en Facebook», con el aviso de que se abren en otra ventana, y puede activarlas con el teclado
