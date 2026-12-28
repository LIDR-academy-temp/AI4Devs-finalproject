# Spec Delta

## ADDED Requirements

### Requirement: Fotos HEIC del iPhone
El buceador SHALL poder adjuntar fotos HEIC tal como salen del iPhone, sin convertirlas antes, con los mismos límites que las JPEG y PNG. SHALL verse en cualquiera de los navegadores soportados y MUST NOT conservar los datos incrustados sobre dónde y con qué aparato se hicieron (RF-16, HU-22 CA-2, HU-23).

#### Scenario: Foto de iPhone
- **WHEN** un buceador adjunta una foto HEIC sin convertirla y guarda
- **THEN** se admite y se ve en cualquiera de los navegadores soportados

#### Scenario: Sin datos incrustados
- **WHEN** alguien descarga desde la aplicación una foto que se subió en HEIC
- **THEN** el archivo no contiene dónde ni con qué aparato se hizo

#### Scenario: Formatos admitidos
- **WHEN** un buceador intenta adjuntar un formato no admitido
- **THEN** se rechaza y se indica que se admiten JPEG, PNG y HEIC
