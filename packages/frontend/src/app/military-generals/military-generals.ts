import type { NzMessageRef, NzMessageService } from 'ng-zorro-antd/message'
import type { TNgInjectAsync, TNgTypeAsync } from '#types/angularTypes'
import type { IServiceDataReturnType } from '#types/response'
import type { IGraphQLQuerySchema } from '#utils/request'
import { NgTemplateOutlet } from '@angular/common'
import { Component, inject, injectAsync, OnInit, PendingTasks, signal, type WritableSignal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { TranslatePipe } from '@ngx-translate/core'
import { NzButtonModule } from 'ng-zorro-antd/button'
import { InfluencePipe } from './influence-pipe'
import { MilitaryGeneralsService } from './military-generals.service'

@Component({
  selector: 'app-military-generals',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    TranslatePipe,
    NzButtonModule,
    InfluencePipe,
  ],
  providers: [MilitaryGeneralsService],
  templateUrl: './military-generals.html',
  styleUrl: './military-generals.sass',
})
export class MilitaryGenerals implements OnInit {
  private readonly pendingTasks: PendingTasks = inject(PendingTasks)

  private readonly messageServiceAsync: TNgInjectAsync<NzMessageService> = injectAsync(
    (): TNgTypeAsync<NzMessageService> => import('ng-zorro-antd/message').then(m => m.NzMessageService))

  private readonly militaryGeneralsService: MilitaryGeneralsService = inject(MilitaryGeneralsService)

  public militaryGeneralsList: WritableSignal<IGraphQLQuerySchema['militaryGenerals']['list']> = signal([])

  async getMilitaryGenerals(): Promise<NzMessageRef | void> {
    const res: IServiceDataReturnType<IGraphQLQuerySchema['militaryGenerals']['list']>
      = await this.militaryGeneralsService.getMilitaryGenerals()

    if (res.errorMessage) {
      const messageService: NzMessageService = await this.messageServiceAsync()
      return messageService.error(res.errorMessage)
    }

    this.militaryGeneralsList.set(res.data)
  }

  ngOnInit(): void {
    this.pendingTasks.run((): Promise<NzMessageRef | void> => this.getMilitaryGenerals())
  }
}
