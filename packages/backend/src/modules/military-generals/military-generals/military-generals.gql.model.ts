import { Field, ObjectType } from '@nestjs/graphql'
import {
  MilitaryGeneralInformationGqlModel,
} from '../military-general-information/military-general-information.gql.model.ts'
import { InfluencesEnum, InfluencesEnumScalar } from './military-generals.enum.ts'

@ObjectType({ description: '单个武将基本信息' })
export class MilitaryGeneralItemModel {
  id!: number
  /** 武将名字 */
  name!: string
  /** 武将阵营 */
  @Field(() => InfluencesEnumScalar) influence!: InfluencesEnum
  /** 武将的攻击力和防御力 */
  militaryGeneralInformation?: MilitaryGeneralInformationGqlModel | null
}

@ObjectType({ description: '武将基本信息' })
export class MilitaryGeneralsGqlModel {
  /** 武将列表 */
  list!: Array<MilitaryGeneralItemModel>
  /** 武将信息查询 */
  one!: MilitaryGeneralItemModel | null
}
