import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import { HydratedDocument, Types } from 'mongoose';

export type FormDocument = HydratedDocument<Form>;

@ObjectType()
@Schema({ _id: false })
export class FormSettings {
  @Field(() => Boolean, { nullable: true })
  @Prop()
  limitOneResponsePerPerson?: boolean;

  @Field(() => String, { nullable: true })
  @Prop()
  confirmationMessage?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  redirectUrl?: string;

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String], default: undefined })
  webhooks?: string[];

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String], default: undefined })
  notificationEmails?: string[];

  @Field(() => Number, { nullable: true })
  @Prop()
  closeAt?: number;
}

export const FormSettingsSchema = SchemaFactory.createForClass(FormSettings);

@ObjectType()
@Schema({ timestamps: true, collection: 'forms' })
export class Form {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field(() => String)
  @Prop({ required: true, index: true })
  organizationId: string;

  @Field(() => String)
  @Prop({ required: true, trim: true })
  title: string;

  @Field(() => String, { nullable: true })
  @Prop({ trim: true })
  description?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @Prop({ type: [Object], default: [] })
  blocks?: unknown[];

  @Field(() => FormSettings, { nullable: true })
  @Prop({ type: FormSettingsSchema })
  settings?: FormSettings;

  @Field(() => String, { nullable: true })
  @Prop({ trim: true, index: true })
  slug?: string;

  @Field(() => Boolean, { nullable: true })
  @Prop({ default: false })
  isClosed?: boolean;

  @Field(() => Boolean, { nullable: true })
  @Prop({ default: false })
  archived?: boolean;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}

export const FormSchema = SchemaFactory.createForClass(Form);

FormSchema.index({ organizationId: 1, updatedAt: -1 });
FormSchema.index(
  { organizationId: 1, slug: 1 },
  { unique: true, partialFilterExpression: { slug: { $type: 'string' } } },
);
