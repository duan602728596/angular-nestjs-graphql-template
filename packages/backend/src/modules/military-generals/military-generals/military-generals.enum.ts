import type { GraphQLScalarType } from 'graphql'
import { InfluencesEnum } from '@angular-nestjs-graphql-template/shared/enum'
import { registerEnumType } from '@nestjs/graphql'
import { createEnumValueScalar } from '../../../utils/graphqlScalar/createEnumValueScalar.ts'

registerEnumType(InfluencesEnum, {
  name: 'InfluencesEnum',
  description: '三国势力',
  valuesMap: {
    Wei: {
      description: '魏国',
    },
    Shu: {
      description: '蜀国',
    },
    Wu: {
      description: '吴国',
    },
  },
})
export const InfluencesEnumScalar: GraphQLScalarType = createEnumValueScalar('InfluencesEnum', InfluencesEnum)

export { InfluencesEnum }
