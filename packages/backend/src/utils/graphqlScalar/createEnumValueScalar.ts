import { BadRequestException } from '@nestjs/common'
import { GraphQLScalarType } from 'graphql'

/**
 * 验证是否是合法的enum值
 * @param {Array<string | number>} validValues
 * @param {unknown} value
 * @param {string} name
 * @return {string | number}
 */
function validate(validValues: Array<string | number>, value: unknown, name: string): string | number {
  if (!((typeof value === 'string' || typeof value === 'number') && validValues.includes(value))) {
    throw new BadRequestException(
      `Invalid value "${value}" for scalar ${name}. Expected one of: ${validValues.join(', ')}`,
    )
  }
  return value
}

/**
 * enum解析器
 * @param {string} name
 * @param enumObj
 * @param {string} [description]
 */
export function createEnumValueScalar<T extends Record<string, string | number>>(
  name: string,
  enumObj: T,
  description?: string,
) {
  // 提取合法的 enum values
  const validValues: Array<string | number> = Object.values(enumObj)
  return new GraphQLScalarType({
    name: `${name}Scalar`,
    description: description || `Custom enum scalar for ${name} values`,
    // 后端返回给前端时调用（序列化）
    coerceOutputValue(value: unknown): string | number {
      return validate(validValues, value, name)
    },
  })
}
