import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';

import { ActivatedRoute } from '@angular/router';

import { Article } from '../models/article.model';
import { AuthService } from '../services/auth.service';
import { ArticleService } from '../services/article.service';

@Component({
  selector: 'app-articles',
  templateUrl: './articles.component.html',
  styleUrl: './articles.component.css',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlesComponent implements OnInit {

  // SERVICES
  private readonly articleService = inject(ArticleService);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  // STATE
  protected readonly articles = signal<Article[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly searchQuery = signal('');

  // AUTH
  protected readonly currentUser = this.authService.currentUser;

  protected readonly currentUserId = computed(
    () => this.currentUser()?.id ?? null
  );

  // FILTERED ARTICLES
  protected readonly filteredArticles = computed(() => {
    const articles = this.articles();

    const search = this.searchQuery()
      .toLowerCase()
      .trim();

    if (!search) {
      return articles;
    }

    return articles.filter(article => {
      const title = article.title?.toLowerCase() || '';
      const content = article.content?.toLowerCase() || '';
      const author = article.authorName?.toLowerCase() || '';

      return (
        title.includes(search) ||
        content.includes(search) ||
        author.includes(search)
      );
    });
  });

  // ARTICLE COUNT
  protected readonly articleCount = computed(
    () => this.filteredArticles().length
  );

  ngOnInit(): void {
    this.loadArticles();

    this.route.queryParamMap.subscribe(params => {
      this.searchQuery.set(params.get('search') || '');
    });
  }

  // ARTICLE OWNERSHIP
  protected canEdit(article: Article): boolean {
    return this.currentUserId() === article.authorId;
  }

  // ARTICLE PREVIEW
  protected getPreview(content: string): string {
    const maxLength = 180;

    if (content.length <= maxLength) {
      return content;
    }

    return content.slice(0, maxLength) + '...';
  }

  // TRACK BY
  protected trackByArticleId(
    index: number,
    article: Article
  ): string {
    return article.id;
  }

  // DELETE
  protected deleteArticle(article: Article): void {

    const currentUser = this.currentUser();

    if (!currentUser) {
      return;
    }

    const confirmed = globalThis.confirm(
      `Delete "${article.title}"?`
    );

    if (!confirmed) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.articleService
      .deleteArticle(article.id, currentUser)
      .subscribe({

        next: () => {
          this.loadArticles();
        },

        error: (error: unknown) => {
          this.isLoading.set(false);

          this.errorMessage.set(
            this.extractErrorMessage(
              error,
              'Unable to delete the article right now.'
            )
          );
        },
      });
  }

  // LOAD ARTICLES
  private loadArticles(): void {

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.articleService.getArticles().subscribe({

      next: (articles) => {

        // NEWEST FIRST
        const sorted = [...articles].sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime()
        );

        this.articles.set(sorted);
        this.isLoading.set(false);
      },

      error: (error: unknown) => {

        this.isLoading.set(false);

        this.errorMessage.set(
          this.extractErrorMessage(
            error,
            'Unable to load articles right now.'
          )
        );
      },
    });
  }

  // ERROR FORMATTER
  private extractErrorMessage(
    error: unknown,
    fallbackMessage: string
  ): string {

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return fallbackMessage;
  }
}