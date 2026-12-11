import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { TranslatePipe } from '@ngx-translate/core'
import { NzButtonModule } from 'ng-zorro-antd/button'

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    TranslatePipe,
    NzButtonModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.sass',
})
export class Home {}
