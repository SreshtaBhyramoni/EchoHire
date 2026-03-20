import { Controller, Control, FieldValues, Path } from "react-hook-form";

import {
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface FormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "password";
}

const FormField = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
}: FormFieldProps<T>) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {/* <FormLabel className="label">{label}</FormLabel> */}
          <FormLabel htmlFor={name} className="label">
  {label}
</FormLabel>
          <FormControl>
            {/* <Input
              className="input"
              type={type}
              placeholder={placeholder}
              {...field}
            /> */}
            {/* <Input
  id={name}
  className="input"
  type={type}
  placeholder={placeholder}
  {...field}
/> */}
<Input
  id={name}
  aria-describedby={`${name}-description`}
  className="input"
  type={type}
  placeholder={placeholder}
  {...field}
/>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FormField;
