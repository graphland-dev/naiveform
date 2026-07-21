import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import { HydratedDocument, Types } from 'mongoose';

export type FormResponseDocument = HydratedDocument<FormResponse>;

@ObjectType()
@Schema({ timestamps: true, collection: 'form_responses' })
export class FormResponse {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field(() => String)
  @Prop({ required: true, index: true })
  organizationId: string;

  @Field(() => String)
  @Prop({ required: true, index: true })
  formId: string;

  @Field(() => GraphQLJSON)
  @Prop({ type: Object, required: true, default: {} })
  answers: Record<string, unknown>;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}

export const FormResponseSchema = SchemaFactory.createForClass(FormResponse);

FormResponseSchema.index({ organizationId: 1, formId: 1, createdAt: -1 });
