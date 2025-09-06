import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CreatorAccessComponent } from '../../components/creator-access/creator-access.component';

@Component({
  selector: 'app-creator-access-page',
  templateUrl: './creator-access-page.component.html',
  styleUrls: ['./creator-access-page.component.scss'],
  standalone: true,
  imports: [IonicModule, CreatorAccessComponent]
})
export class CreatorAccessPageComponent {
  constructor() {}
}
