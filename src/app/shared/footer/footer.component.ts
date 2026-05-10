import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  protected readonly name = 'Youssif';
  protected readonly address = 'Port Said, Egypt';
  protected readonly phone = '01006454906';
  protected readonly email = signal('');
  protected readonly isSubscribing = signal(false);
  protected readonly subscriptionMessage = signal('');
  protected readonly currentYear = new Date().getFullYear();

  protected readonly isEmailValid = computed(() => {
    const emailValue = this.email();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailValue);
  });

  protected readonly isSubmitDisabled = computed(() => {
    return !this.isEmailValid() || this.isSubscribing();
  });

  protected subscribeNewsletter(): void {
    if (!this.isEmailValid()) {
      this.subscriptionMessage.set('Please enter a valid email address.');
      setTimeout(() => this.subscriptionMessage.set(''), 3000);
      return;
    }

    this.isSubscribing.set(true);

    // Simulate API call
    setTimeout(() => {
      this.subscriptionMessage.set(
        `✓ Thanks for subscribing with ${this.email()}! We'll keep you updated.`,
      );
      this.email.set('');
      this.isSubscribing.set(false);

      // Clear message after 4 seconds
      setTimeout(() => this.subscriptionMessage.set(''), 4000);
    }, 800);
  }
}
