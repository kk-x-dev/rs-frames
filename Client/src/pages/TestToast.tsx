import { toast } from "react-hot-toast";

const TestToast = () => {
  const showDummyToast = ()=>{
    toast.success('hellow boi')
  }
  return (
    <div className="p-8">
      <button onClick={showDummyToast} className="btn btn-primary">
        Show Toast
      </button>
    </div>
  )
}

export default TestToast