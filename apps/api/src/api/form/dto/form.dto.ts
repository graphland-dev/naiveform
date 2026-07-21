import { Field, InputType } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

@InputType()
export class FormSettingsInput {
  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  @IsBoolean()
  limitOneResponsePerPerson?: boolean;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  confirmationMessage?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  redirectUrl?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  webhooks?: string[];

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  notificationEmails?: string[];

  @Field(() => Number, { nullable: true })
  @IsOptional()
  @IsNumber()
  closeAt?: number;
}

@InputType()
export class CreateFormInput {
  @Field(() => String)
  @IsString()
  @MinLength(1)
  title: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  blocks?: unknown[];

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  slug?: string;

  @Field(() => FormSettingsInput, { nullable: true })
  @IsOptional()
  settings?: FormSettingsInput;
}

@InputType()
export class UpdateFormInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  blocks?: unknown[];

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  slug?: string;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  @IsBoolean()
  isClosed?: boolean;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  @IsBoolean()
  archived?: boolean;

  @Field(() => FormSettingsInput, { nullable: true })
  @IsOptional()
  settings?: FormSettingsInput;
}
