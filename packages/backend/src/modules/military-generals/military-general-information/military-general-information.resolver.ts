import type { GraphQLScalarType } from 'graphql'
import { Args, Int, Query, Resolver } from '@nestjs/graphql'
import { MilitaryGeneralInformationGqlModel } from './military-general-information.gql.model.ts'
import { MilitaryGeneralInformationService } from './military-general-information.service.ts'

@Resolver((): typeof MilitaryGeneralInformationGqlModel => MilitaryGeneralInformationGqlModel)
export class MilitaryGeneralInformationResolver {
  constructor(
    private readonly militaryGeneralInformationService: MilitaryGeneralInformationService,
  ) {}

  @Query((): typeof MilitaryGeneralInformationGqlModel => MilitaryGeneralInformationGqlModel, {
    nullable: true,
    description: '武将攻击力和防御力',
  })
  militaryGeneralInformation(
    @Args('id', { type: (): GraphQLScalarType<number> => Int }) id: number,
  ): MilitaryGeneralInformationGqlModel | null {
    return this.militaryGeneralInformationService.getMilitaryGeneralInformation(id)
  }
}
