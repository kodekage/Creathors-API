export class AuthSigninDto {
  public readonly email: string;

  public readonly password: string;
}

export class AuthSignupDto {
  public readonly email: string;

  public readonly name: string;

  public readonly password: string;
}
