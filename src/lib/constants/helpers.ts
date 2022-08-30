import { Injectable } from '@nestjs/common';

@Injectable()
export class Helpers {
  public sluggify(text: string, seperator: string): string {
    const slug = text.split(seperator).join('-').toLowerCase();

    return slug;
  }
}
