import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../helpers/api";
import { useLogin } from "../../hooks/useLogin";
import { useUser } from "../../hooks/useUser";

const Login = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const navigate = useNavigate();
  const { login } = useUser();
  const loginMutation = useLogin();

  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
    },
    validationSchema: Yup.object({
      username: Yup.string().required("Username is required!."),
      password: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .required("Password is required!."),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitting(true);

      try {
        const { token, user } = await loginMutation.mutateAsync(values);
        login(token, user, user.role);
        toast.success("Login successful");
        toast.dismiss();

        if (user.role === "admin") {
          toast("Redirecting to admin dashboard...");
          navigate("/dashboard/admin/overview");
        } else {
          toast("Redirecting to staff dashboard...");
          navigate("/dashboard/staff/overview");
        }
      } catch (err) {
        toast.error(
          getErrorMessage(err, "Login failed. Please try again."),
        );
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="w-screen h-screen bg-primary/10 flex items-center justify-center p-4">
      <div className="lg:w-1/2 md:w-3/4 w-full md:p-8 p-6 bg-white shadow-2xl rounded-xl text-center">
        <h1 className="nav-brand">Gleams</h1>
        <h3 className="text-xl font-semibold">Login</h3>
        <form
          onSubmit={formik.handleSubmit}
          className="flex flex-col gap-6 my-4"
        >
          <div className="text-start flex flex-col gap-1">
            <label className="font-medium" htmlFor="username">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full h-[45px] border border-black/30 outline-0 indent-3 rounded-md"
            />
            {formik.touched.username && formik.errors.username && (
              <small className="text-red-600">{formik.errors.username}</small>
            )}
          </div>
          <div className="text-start flex flex-col gap-1">
            <label className="font-medium" htmlFor="password">
              Password
            </label>
            <div className="flex items-center w-full h-[45px] border border-black/30 outline-0 rounded-md overflow-hidden pe-2">
              <input
                type={`${isVisible ? "text" : "password"}`}
                id="password"
                name="password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full h-full border-0 outline-0 indent-3 pr-2"
              />
              <button type="button" onClick={() => setIsVisible(!isVisible)}>
                {isVisible ? (
                  <IoEyeOutline size={20} />
                ) : (
                  <IoEyeOffOutline size={20} />
                )}
              </button>
            </div>
            {formik.touched.password && formik.errors.password && (
              <small className="text-red-600">{formik.errors.password}</small>
            )}
          </div>
          <button
            type="submit"
            disabled={!formik.isValid || formik.isSubmitting}
            className="bg-primary text-white mt-5 h-[50px] rounded-md cursor-pointer opacity-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-500"
          >
            {formik.isSubmitting ? "Logging in..." : "Log In"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
