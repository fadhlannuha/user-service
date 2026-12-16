import { HttpStatus, NotFoundException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
  constructor(id: number | string) {
    super({
      statusCode: HttpStatus.NOT_FOUND,
      error: 'UserNotFoundException',
      message: `User dengan ID ${id} tidak ditemukan`,
    });
  }
}
