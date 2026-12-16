import type { GraphQLScalarType } from 'graphql'
import { Args, Int, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql'
import {
  MilitaryGeneralInformationGqlModel,
} from '../military-general-information/military-general-information.gql.model.ts'
import { MilitaryGeneralInformationService } from '../military-general-information/military-general-information.service.ts'
import { MilitaryGeneralItemModel, MilitaryGeneralsGqlModel } from './military-generals.gql.model.ts'
import { MilitaryGeneralsService } from './military-generals.service.ts'

@Resolver((): typeof MilitaryGeneralItemModel => MilitaryGeneralItemModel)
export class MilitaryGeneralItemResolver {
  constructor(
    private readonly militaryGeneralInformationService: MilitaryGeneralInformationService,
  ) {}

  @ResolveField((): typeof MilitaryGeneralInformationGqlModel => MilitaryGeneralInformationGqlModel, {
    name: 'militaryGeneralInformation',
    nullable: true,
    description: '武将的攻击力和防御力信息',
  })
  getMilitaryGeneralInformationByParent(
    @Parent() parent: MilitaryGeneralItemModel,
  ): MilitaryGeneralInformationGqlModel | null {
    return this.militaryGeneralInformationService.getMilitaryGeneralInformation(parent.id)
  }
}

@Resolver((): typeof MilitaryGeneralsGqlModel => MilitaryGeneralsGqlModel)
export class MilitaryGeneralsResolver {
  constructor(
    private readonly militaryGeneralsService: MilitaryGeneralsService,
  ) {}

  @Query((): typeof MilitaryGeneralsGqlModel => MilitaryGeneralsGqlModel, { description: '武将基本信息' })
  militaryGenerals(): object {
    return {}
  }

  @ResolveField((): Array<typeof MilitaryGeneralItemModel> => [MilitaryGeneralItemModel], {
    name: 'list',
    description: '武将列表',
  })
  getList(): Array<MilitaryGeneralItemModel> {
    return this.militaryGeneralsService.getMilitaryGeneralsList()
  }

  @ResolveField((): typeof MilitaryGeneralItemModel => MilitaryGeneralItemModel, {
    name: 'one',
    nullable: true,
    description: '查询单个武将信息',
  })
  queryOne(
    @Args('id', { type: (): GraphQLScalarType<number> => Int }) id: number,
  ): MilitaryGeneralItemModel | null {
    return this.militaryGeneralsService.getMilitaryGeneralOneById(id)
  }
}
