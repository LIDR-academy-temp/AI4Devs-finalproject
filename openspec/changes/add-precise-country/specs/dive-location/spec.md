# Spec Delta

## ADDED Requirements

### Requirement: País calculado con precisión
El sistema SHALL calcular en el servidor el país o territorio del punto de cada inmersión según ISO 3166-1 y proponerlo al buceador. En el mar, SHALL proponer el de la costa más cercana. Los territorios alejados de su país, como Bonaire o la Polinesia Francesa, SHALL proponerse con su propio código, y las regiones integradas, como Canarias, con el del país. Un punto en la Antártida o junto a ella SHALL proponerse como Antártida (RF-14, HU-18).

#### Scenario: Punto en tierra
- **WHEN** se marca un punto en Cadaqués
- **THEN** se propone España

#### Scenario: Punto en el mar
- **WHEN** se marca un punto en el Mediterráneo a 20 km de la costa de Mallorca y a más de la de cualquier otro país
- **THEN** se propone España

#### Scenario: Territorio alejado
- **WHEN** se marca un punto en Bonaire o en la Polinesia Francesa
- **THEN** se propone ese territorio, no los Países Bajos ni Francia

#### Scenario: Región integrada
- **WHEN** se marca un punto en Tenerife
- **THEN** se propone España

#### Scenario: Antártida
- **WHEN** se marca un punto en la Antártida o en el mar junto a ella
- **THEN** se propone «Antártida»
