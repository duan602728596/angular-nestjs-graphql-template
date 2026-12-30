import type { TNgInjectAsync, TNgTypeAsync } from '#types/angularTypes'
import type { IServiceDataReturnType } from '#types/response'
import type { IGraphQLQuerySchema } from '#utils/request'
import { Component, inject, injectAsync, OnInit, PendingTasks, signal, type WritableSignal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { MessageService } from '@exhaustive-ui/core/api'
import { ButtonModule } from '@exhaustive-ui/core/button'
import { TableModule } from '@exhaustive-ui/core/table'
import { ToastModule } from '@exhaustive-ui/core/toast'
import { $dt } from '@exhaustive-ui/themes'
import { TranslatePipe } from '@ngx-translate/core'
import { InfluencePipe } from './influence-pipe'
import { MilitaryGeneralsService } from './military-generals.service'

@Component({
  selector: 'app-military-generals',
  imports: [
    RouterLink,
    TranslatePipe,
    ButtonModule,
    TableModule,
    ToastModule,
    InfluencePipe,
  ],
  providers: [MessageService, MilitaryGeneralsService],
  templateUrl: './military-generals.html',
  styleUrl: './military-generals.sass',
})
export class MilitaryGenerals implements OnInit {
  private readonly pendingTasks: PendingTasks = inject(PendingTasks)

  private readonly messageServiceAsync: TNgInjectAsync<MessageService> = injectAsync(
    (): TNgTypeAsync<MessageService> => import('@exhaustive-ui/core/api').then(m => m.MessageService))

  private readonly militaryGeneralsService: MilitaryGeneralsService = inject(MilitaryGeneralsService)

  $dt = $dt

  public militaryGeneralsList: WritableSignal<IGraphQLQuerySchema['militaryGenerals']['list']> = signal([])

  ngOnInit(): void {
    this.pendingTasks.run((): Promise<void> => this.getMilitaryGenerals())
  }

  async getMilitaryGenerals(): Promise<void> {
    const res: IServiceDataReturnType<IGraphQLQuerySchema['militaryGenerals']['list']>
      = await this.militaryGeneralsService.getMilitaryGenerals()

    if (res.errorMessage) {
      const messageService: MessageService = await this.messageServiceAsync()
      return messageService.add({ key: 'fetch-error', severity: 'error', detail: res.errorMessage })
    }

    this.militaryGeneralsList.set(res.data)
  }
}
