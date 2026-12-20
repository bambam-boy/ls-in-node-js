const child_process=require("node:child_process");
const fs=require("node:fs");
const path=require("node:path");

let has_flags=false;


function main(){
  let args=process.argv;
  let first_arg='';
  if(args.length>2){
    has_flags=true;
  }
  else{
    has_flags=false;
  }
  args.splice(0,1);
  first_arg=args[0];
  args.splice(0,1);
  return_value(first_arg,args,);
}


function return_value(dir,flags){
  const current_path=path.dirname(dir);
  const users=get_all_users();
  fs.readdirSync(current_path).forEach((value)=>{
    if (!has_flags){
        print(value);
    }else{
      let info="";
      const stats=fs.statSync(value);
      flags.forEach((flag)=> {
        switch (flag) {
          case '-l':
            info+=`${access_and_perms(value,stats)} `;
            info+=`${stats.nlink} `;
            uandg=get_file_user_and_group(value,users,stats)
            info+=`${uandg[0]} `;
            info+=`${uandg[1]} `;
            info+=`${stats.size} `
            info+=`${get_time(stats)} `
            break;
          case '-i':
            info+=`${stats.ino} `;
            break;
        }
      })
      info+=`${value}`
      print(info);
    }
  })
}


function get_file_user_and_group(value,users,stats){
  let splited_users=users.split("\n");
  let uname,gname;
  splited_users.forEach((user)=>{
    if(user==""){
      return;
    }

    let xsplit=user.split(":x:");
    let info=xsplit[1].toString().split(":");

    if(stats.uid==info[0]){
      uname=xsplit[0]
    }
    if(stats.gid==info[1]){
      gname=info[2]
    }
  })
  return [uname,gname]
}


function get_time(stats){
  const date = stats.mtime;

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr',
    'May', 'Jun', 'Jul', 'Aug',
    'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const month = months[date.getMonth()];
  const day = String(date.getDate()).padStart(2, '0');

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${month} ${day} ${hours}:${minutes}`;
}


function get_all_users(){
  try{
    return child_process.execSync('getent passwd').toString();
  }
  catch(err){
    print(err)
  }
}

function access_and_perms(value,stats){
  let type='';
  let access='';
  let type_and_access='';

  if(stats.isFile()){
    type_and_access='-'
  }else if(stats.isDirectory()){
    type_and_access='d';
  }else if(stats.isSymbolicLink()){
    type_and_access="l";
  }

  const values={
    1:'x',
    2:'w',
    4:'r',
  }

  for (let j=2;j>=0;j--){
    for(let i=4;i>=1;i/=2){
      let mode=j==0?i:(i*Math.pow(8,j))
      if((stats.mode&mode)!=0){
        type_and_access+=values[i]
      }else{
        type_and_access+='-' 
      }
    }
  }

  return type_and_access
}


function print(...value){
  if (value.length==1){
    console.log(value[0]);
  }
  else{
    console.log(value);
  }
}


main();
