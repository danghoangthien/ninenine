export abstract class StatusValueObject {
  abstract getValue(): string;
  abstract toString(): string;
  
  equals(other: StatusValueObject): boolean {
    return this.getValue() === other.getValue();
  }
  
  abstract canTransitionTo(target: StatusValueObject): boolean;
}

