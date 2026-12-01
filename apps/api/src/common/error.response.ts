import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Formato das exceções HTTP do Nest, só para documentação.
export class ErrorResponse {
  @ApiProperty({ type: Number })
  statusCode: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    description: 'Lista de mensagens nos erros de validação.',
  })
  message: string | string[];

  @ApiPropertyOptional({ type: String })
  error?: string;

  @ApiPropertyOptional({ type: String })
  errorCode?: string;
}
