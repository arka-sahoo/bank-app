import { Button as BaseButton } from "@base-ui/react/button";

export function Button(props: BaseButton.Props) {
  return <BaseButton type="button" {...props} />;
}
