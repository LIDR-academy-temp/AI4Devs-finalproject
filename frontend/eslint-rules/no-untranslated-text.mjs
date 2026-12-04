/**
 * Complementa `react/jsx-no-literals`, que no ve el texto escrito dentro de una expresión
 * ni el de los atributos.
 */

// Atributos cuyo valor se lee o se muestra. Los tres últimos son de componentes propios:
// al crear un componente que reciba texto, hay que añadir aquí sus propiedades.
const TEXT_ATTRIBUTES = new Set([
  'alt',
  'title',
  'placeholder',
  'label',
  'aria-label',
  'aria-description',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'appName',
  'heading',
  'message',
]);

const HAS_LETTERS = /\p{L}/u;

/** Textos escritos a mano que pueden acabar siendo el valor de la expresión. */
function findLiterals(node) {
  switch (node.type) {
    case 'Literal':
      return typeof node.value === 'string' && HAS_LETTERS.test(node.value) ? [node] : [];
    case 'TemplateLiteral':
      return node.quasis.some((quasi) => HAS_LETTERS.test(quasi.value.raw))
        ? [node]
        : node.expressions.flatMap(findLiterals);
    case 'ConditionalExpression':
      return [node.consequent, node.alternate].flatMap(findLiterals);
    case 'LogicalExpression':
      return (node.operator === '&&' ? [node.right] : [node.left, node.right]).flatMap(
        findLiterals,
      );
    case 'BinaryExpression':
      return node.operator === '+' ? [node.left, node.right].flatMap(findLiterals) : [];
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
      return findLiterals(node.expression);
    default:
      return [];
  }
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { untranslated: 'Texto sin traducir: debe salir de los ficheros de mensajes.' },
  },
  create(context) {
    const report = (expression) => {
      for (const node of findLiterals(expression)) {
        context.report({ node, messageId: 'untranslated' });
      }
    };

    return {
      JSXAttribute(node) {
        if (!node.value || !TEXT_ATTRIBUTES.has(node.name.name)) return;
        report(node.value.type === 'JSXExpressionContainer' ? node.value.expression : node.value);
      },
      JSXExpressionContainer(node) {
        const isContent = node.parent.type === 'JSXElement' || node.parent.type === 'JSXFragment';
        // El texto puesto directamente, sin más, ya lo señala `react/jsx-no-literals`.
        if (isContent && node.expression.type !== 'Literal') report(node.expression);
      },
    };
  },
};

export default rule;
