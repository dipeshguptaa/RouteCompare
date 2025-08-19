Rails.application.routes.draw do
  # Root route
  root 'home#index'
  
  # Authentication
  get 'login', to: 'sessions#new'
  post 'login', to: 'sessions#create'
  delete 'logout', to: 'sessions#destroy'
  
  # User management
  resources :users do
    member do
      patch 'activate'
      get 'profile'
    end
    collection do
      get 'search'
    end
  end
  
  # Deals - core functionality
  resources :deals do
    member do
      post 'vote_up'
      post 'vote_down'
      get 'share'
    end
    collection do
      get 'hot_deals'
      get 'trending'
      get 'european_deals'
      get 'black_friday'
    end
    resources :comments, only: [:index, :create, :destroy]
  end
  
  # Categories
  resources :categories, only: [:index, :show]
  
  # Europe-specific routes
  get 'german_deals', to: 'deals#german_deals'
  get 'uk_deals', to: 'deals#uk_deals'
  get 'french_deals', to: 'deals#french_deals'
  
  # Payment integrations
  post 'paypal_integration', to: 'payments#paypal_callback'
  post 'stripe_webhook', to: 'payments#stripe_webhook'
  post 'klarna_callback', to: 'payments#klarna_callback'
  
  # API routes
  namespace :api do
    namespace :v1 do
      resources :deals, only: [:index, :show]
      resources :users, only: [:show, :create]
      get 'trending', to: 'deals#trending'
      get 'hot', to: 'deals#hot_deals'
    end
  end
  
  # Admin interface
  namespace :admin do
    root 'dashboard#index'
    resources :users
    resources :deals do
      member do
        patch 'approve'
        patch 'reject'
      end
    end
    resources :categories
    resources :merchants
  end
  
  # Multi-language support
  scope ':locale', locale: /en|de|fr/ do
    get 'localized_deals', to: 'deals#localized'
  end
end