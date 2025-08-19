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
      get 'indian_deals'
      get 'festival_offers'
    end
    resources :comments, only: [:index, :create, :destroy]
  end
  
  # Categories
  resources :categories, only: [:index, :show]
  
  # India-specific routes
  get 'paytm_deals', to: 'deals#paytm_deals'
  get 'flipkart_deals', to: 'deals#flipkart_deals'
  get 'amazon_india', to: 'deals#amazon_india'
  
  # Payment integrations
  post 'paytm_integration', to: 'payments#paytm_callback'
  post 'razorpay_webhook', to: 'payments#razorpay_webhook'
  
  # API routes
  namespace :api do
    namespace :v1 do
      resources :deals, only: [:index, :show]
      resources :users, only: [:show, :create]
      get 'trending', to: 'deals#trending'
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
  end
end