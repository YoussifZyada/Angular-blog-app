import { Component, HostListener, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly currentUser = this.authService.currentUser;
  protected readonly isAuthenticated = computed(() => this.currentUser() !== null);

  isMobileMenuOpen = false;
  isScrolled = false;
  isUserMenuOpen = false;
  isSearchOpen = false;
  searchQuery = '';

  protected performSearch(): void {
    const query = this.searchQuery.trim();
    if (query) {
      this.closeSearch();
      this.router.navigate(['/articles'], { queryParams: { search: query } });
    }
  }

  protected toggleSearch(): void {
    this.isSearchOpen = !this.isSearchOpen;
    if (this.isSearchOpen) {
      setTimeout(() => {
        const input = document.querySelector('.search-input') as HTMLInputElement;
        input?.focus();
      }, 100);
    }
  }

  protected closeSearch(): void {
    this.isSearchOpen = false;
    this.searchQuery = '';
  }

  protected logout(): void {
    this.authService.logout();
  }

  protected toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    this.isUserMenuOpen = false;
    this.isSearchOpen = false;
    document.body.style.overflow = this.isMobileMenuOpen ? 'hidden' : '';
  }

  protected closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
    document.body.style.overflow = '';
  }

  protected toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
    this.isMobileMenuOpen = false;
    this.isSearchOpen = false;
    document.body.style.overflow = '';
  }

  protected closeUserMenu(): void {
    this.isUserMenuOpen = false;
  }

  protected scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    this.isScrolled = window.scrollY > 20;
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget | null): void {
    if (!(target instanceof HTMLElement)) {
      return;
    }
    const userMenu = document.querySelector('.user-menu-dropdown') as HTMLElement;
    if (userMenu && !userMenu.contains(target)) {
      this.isUserMenuOpen = false;
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.isUserMenuOpen = false;
      this.isMobileMenuOpen = false;
      this.isSearchOpen = false;
      document.body.style.overflow = '';
    }
  }
}