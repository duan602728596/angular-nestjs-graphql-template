import type { CodegenConfig } from '@graphql-codegen/cli'

/**
 * 创建enum路径
 * @param {TemplateStringsArray} tpl
 */
function _enum(tpl: TemplateStringsArray): Record<string, string> {
  return { [tpl[0]]: `@angular-nestjs-graphql-template/shared/enum#${tpl[0]}` }
}

/**
 * 创建enum scalar路径
 * @param {TemplateStringsArray} tpl
 */
function _scalar(tpl: TemplateStringsArray): Record<string, string> {
  return { [`${tpl[0]}Scalar`]: `@angular-nestjs-graphql-template/shared/enum#${tpl[0]}` }
}

const config: CodegenConfig = {
  schema: 'graphql/schema.gql',
  generates: {
    'graphql/schema.d.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
      ],
      config: {
        enumsAsTypes: true,
        skipTypename: true,
        enumValues: {},
        scalars: Object.assign(
          _scalar`InfluencesEnum`,
        ),
      },
    },
  },
}

export default config
