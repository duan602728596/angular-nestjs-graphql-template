import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { ButtonModule } from '@exhaustive-ui/core/button'
import { TranslatePipe } from '@ngx-translate/core'

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    TranslatePipe,
    ButtonModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.sass',
})
export class Home {}
