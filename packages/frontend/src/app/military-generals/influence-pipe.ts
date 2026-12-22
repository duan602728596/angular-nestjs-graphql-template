import { InfluencesEnum } from '@angular-nestjs-graphql-template/shared/enum'
import { Pipe, PipeTransform } from '@angular/core'

@Pipe({ name: 'influence' })
export class InfluencePipe implements PipeTransform {
  #symbol = {
    [InfluencesEnum.Wei]: '🐺',
    [InfluencesEnum.Shu]: '🐉',
    [InfluencesEnum.Wu]: '🐯',
  } as const

  transform(value: InfluencesEnum): string {
    return `${this.#symbol[value]} ${value}`
  }
}
