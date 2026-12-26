import * as Dialog from "@radix-ui/react-dialog";
import {useSelector,useDispatch} from "react-redux"
import { setSignupModal,setSigninModal } from "../slice/modalSlice";
import { useForm } from "react-hook-form";
import { registerUser } from "../slice/userSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import {z} from "zod"

const schema = z.object({
  name:z.string().min(1,{message:"Username is required"}),
  email:z.string().min(1,{message:"Email is required"}).email({message:"Please enter a valid email address"}),
})
// eslint-disable-next-line react/prop-types
const SignupModal = () => {
  const dispatch = useDispatch();
  const {register,handleSubmit,formState:{errors}} = useForm({resolver:zodResolver(schema)});
  const modalData = useSelector(state=>state.modal.signupModal);
  const onSubmit =(data)=>{
    dispatch(registerUser(data));
  }
  return ( 
    <Dialog.Root open={modalData.isOpen} onOpenChange={()=>dispatch(setSignupModal({isOpen:!modalData.isOpen,data:null}))}>
    <Dialog.Trigger/>            
    <Dialog.Portal >
      <Dialog.Overlay/>
      <Dialog.Content className="fixed left-[50%] bg-white top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg sm:rounded-lg">
          <h1 className='text-3xl py-4 font-serif text-center'>Join us Today</h1>
        <div>  
          <h2 className="m-auto text-md text-center w-64 mb-4">
              Enter your username and email address to create an account.
          </h2>
          <form className='my-8' onSubmit={handleSubmit(onSubmit)}>
                <label htmlFor="name" className="block text-sm w-fit m-auto">Username</label>
                <input id="name" {...register("name")} className="block m-auto py-1/2 my-2 border-b-[1px] border-b-gray-700 w-64 outline-none text-center"></input>
                {errors?.name && 
                  <p className="block m-auto text-sm text-red-700 text-center mb-4">{errors?.name?.message}</p>
                } 
                <label htmlFor="email" className="block text-sm w-fit m-auto">Your email</label>
                <input id="email" {...register("email")} className="block m-auto py-1/2 my-2 border-b-[1px] border-b-gray-700 w-64 outline-none text-center"></input>
                {errors?.email && 
                  <p className="block m-auto text-sm text-red-700 text-center mb-4">{errors?.email?.message}</p>
                } 
                <button type="submit" className="block mx-auto whitespace-nowrap bg-black text-white rounded-full px-4 hover:bg-opacity-80 py-2">
                    Sign Up
                </button>
            </form>
            <div className="mt-6 text-gray-500 text-md text-center">
                Already have an account?
                <span  className="text-green-700 font-medium ml-1 cursor-pointer"onClick={()=>{dispatch(setSignupModal({isOpen:false,data:null})); dispatch(setSigninModal({isOpen:true,data:null}))}} >Sign in</span>
            </div>
        </div>
        <Dialog.Close><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6 absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
  )
}

export default SignupModal
