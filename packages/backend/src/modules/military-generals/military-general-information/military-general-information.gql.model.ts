import { ObjectType } from '@nestjs/graphql'

@ObjectType()
export class MilitaryGeneralInformationGqlModel {
  id!: number
  /** 攻击力 */
  attack!: number
  /** 防御力 */
  defense!: number
}
