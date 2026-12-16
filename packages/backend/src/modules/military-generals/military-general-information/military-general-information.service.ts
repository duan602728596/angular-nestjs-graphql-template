import type { MilitaryGeneralInformationGqlModel } from './military-general-information.gql.model.ts'
import { Injectable } from '@nestjs/common'
import { militaryGeneralInformationMockData } from './military-general-information.mock.ts'

@Injectable()
export class MilitaryGeneralInformationService {
  getMilitaryGeneralInformation(id: number): MilitaryGeneralInformationGqlModel | null {
    return militaryGeneralInformationMockData.find(
      (o: MilitaryGeneralInformationGqlModel): boolean => o.id === id) ?? null
  }
}
