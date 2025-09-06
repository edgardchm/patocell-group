import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { BlockingAdminComponent } from '../../components/blocking-admin/blocking-admin.component';

@Component({
  selector: 'app-blocking-admin-page',
  templateUrl: './blocking-admin-page.component.html',
  styleUrls: ['./blocking-admin-page.component.scss'],
  standalone: true,
  imports: [IonicModule, BlockingAdminComponent]
})
export class BlockingAdminPageComponent {
  constructor() {}
}
