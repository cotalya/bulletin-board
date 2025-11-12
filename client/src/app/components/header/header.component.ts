import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
selector: 'app-header',
standalone: true,
imports: [RouterLink, FormsModule],
templateUrl: './header.component.html',
styleUrls: ['./heade.component.css']
})
export class HeaderComponent {
  query = '';
  go() {
    console.log('Searching:', this.query);
  }
}