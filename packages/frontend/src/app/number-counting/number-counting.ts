import { isPlatformServer } from '@angular/common'
import { Component, inject, PendingTasks, PLATFORM_ID } from '@angular/core'
import { RouterLink } from '@angular/router'
import { ButtonModule } from '@exhaustive-ui/core/button'
import { InputText } from '@exhaustive-ui/core/inputtext'
import { minus as IconMinus, plus as IconPlus } from '@exhaustive-ui/icons/round'
import { TranslatePipe } from '@ngx-translate/core'
import { NumberCountingStore, type TNumberCountingStoreTypes } from './number-counting.store'

@Component({
  selector: 'app-number-counting',
  imports: [
    RouterLink,
    TranslatePipe,
    ButtonModule,
    InputText,
  ],
  templateUrl: './number-counting.html',
  styleUrl: './number-counting.sass',
})
export class NumberCounting {
  private readonly pendingTasks: PendingTasks = inject(PendingTasks)
  public readonly numberCountingStore: TNumberCountingStoreTypes['Store'] = inject(NumberCountingStore)
  private readonly isSSR: boolean = isPlatformServer(inject<object>(PLATFORM_ID))

  public icons = {
    plus: IconPlus,
    minus: IconMinus,
  } as const

  constructor() {
    this.pendingTasks.run(async (): Promise<void> => {
      if (this.isSSR) {
        this.numberCountingStore.setCount(33)
      }
    })
  }
}
