import { describe, expect, it } from 'vitest'
import { buildAnalysisMessages } from '../src/prompts/analyze'
import { request } from './fixtures/openrouter'

/**
 * specs/ai · «Qué se envía» y S15: sin contexto, un modelo responde con lo
 * que sabe de su entrenamiento. El análisis tiene que salir solo de la
 * metadata y el README que viajan en el mensaje, también cuando el modelo
 * conoce el repositorio, y lo que no consta se queda vacío.
 */
describe('prompt del análisis', () => {
  it('prohíbe completar con lo que el modelo sepa del repositorio: solo metadata y README (S15)', () => {
    const [system] = buildAnalysisMessages(request())
    expect(system!.role).toBe('system')
    expect(system!.content).toContain('Usa solo la metadata y el README de este mensaje.')
    expect(system!.content).toContain('Aunque conozcas el repositorio o a su autor')
    expect(system!.content).toContain('deja la cadena o la lista vacías y baja aiConfidence')
  })

  it('sin README, el mensaje lo dice, para que la regla tenga a qué agarrarse', () => {
    const [, user] = buildAnalysisMessages(request({ readme: null }))
    expect(user!.content).toContain('README: no tiene')
    expect(user!.content).not.toContain('<<<README')
  })
})
