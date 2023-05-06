export class Constants {
  // controller custom messages
  public static readonly UserLoginMessage = 'User logged in';
  public static readonly UserSignupMessage = 'User account created';
  public static readonly RefreshTokenMessage = 'Tokens refreshed';
  public static readonly UserLogoutMessage = 'User logged out';
  public static readonly ForgotPasswordMessage =
    'Password reset link generated';
  public static readonly PasswordResetMessage = 'Password reset succeeded';
  public static readonly BlockUserMessage = 'User blocked';

  public static readonly WithdrawalAccountCreatedMessage =
    'Withdrawal account created';
  public static readonly WithdrawalAccountFetchedMessage =
    'Withdrawal account list';
  public static readonly WithdrawalAccountRemovedMessage =
    'Withdrawal account deleted';
  public static readonly VerifyWithdrawalAccountMessage =
    'User withdrawal account verified';

  public static readonly UserInfoMessage = 'User info fetched';
  public static readonly EditUserInfoMessage = 'User info edited';
  public static readonly ChangeUserPasswrodMessage = 'User password changed';
  public static readonly GetNotificationPreferenceMessage =
    'User notification preference';
  public static readonly UpdateUserNotificationPreferenceMessage =
    'Updated user notification preference';

  public static readonly ResourcesCurrenciesMessage = 'Active currencies';
  public static readonly ResourcesBanksMessage =
    'Supported payment provider banks';

  public static readonly CreateTipLinkMessage = 'Tip link created';
  public static readonly EditTipLinkMessage = 'Tip link edited';
  public static readonly DisableTipLinkMessage = 'Tip link disabled';
  public static readonly EnableTipLinkMessage = 'Tip link enabled';
  public static readonly TipLinkDetailsMessage = 'Tip link details';
  public static readonly TipLinksMessage = 'Fetched tip links';
  public static readonly TipLinkTransactionsMessage = 'Link transactions';
  public static readonly TipLinkPreviewMessage = 'Tip link preview';
  public static readonly VerifyTipLinkMessage = 'Tip link verified';

  public static readonly GetTipPaymentLinkMessage = 'Tip payment link';
  public static readonly GetStoreOrderPaymentLinkMessage = 'Order payment link';
  public static readonly SuccessfulWithdrawalMessages = 'Withrawal successful';
  public static readonly StoreOrdersMessage = 'Store orders';
  public static readonly StoreOrderDetails = 'Store order detail';

  public static readonly SendEmailVerificationTokenLink =
    'Email verification token generated';
  public static readonly ValidateEmailVerificationTOkenMessage =
    'Email verified';

  // Pagination
  public static readonly PageSize = 10;

  // wallets
  public static readonly GetUserWalletsMessage = 'User wallets';
  public static readonly WalletTransactions = 'User wallets transaction';

  // Analytics
  public static readonly UserAnalytics = 'User analytics';

  // Stores
  public static readonly CreateStoreMessage = 'Store created';
  public static readonly EditStoreMessage = 'Store edited';
  public static readonly GetUserStoresMessage = 'User stores';
  public static readonly CreateStoreProductMessage = 'Store producted created';
  public static readonly GetStoreProductsMessage = 'Store products';
  public static readonly GetStoreProductDetailMessage = 'Store product details';
  public static readonly ToggleStoreProductMessage =
    'Product visibility updated';
  public static readonly DeleteStoreProductMessage = 'Product deleted';
  public static readonly EditStoreProductMessage = 'Product updated';

  public static readonly GetCustomersMessage = 'Customers';
  public static readonly CustomerDetailsMessage = 'Customer details';
  public static readonly CustomerTransactions = 'Customer transactions';
}
