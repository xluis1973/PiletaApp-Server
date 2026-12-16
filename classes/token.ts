import jwt from 'jsonwebtoken';



export default class Token{

    private static seed: string = (() => {
        const secret = process.env.JWT_SECRET;
        if (!secret || secret.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
        return secret;
    })();
    private static caducidad:string='30d';

    constructor(){}

    static getJwtToken(payload:any):string{


        return jwt.sign({
            usuario:payload
        },this.seed,{expiresIn:this.caducidad});


    }

    static compareToken(userToken:string){

        return new Promise((resolve,reject)=>{

            jwt.verify(userToken,this.seed,(err,decoder)=>{
                if(err){
                    reject();
    
                }else {
                    resolve(decoder);
                }
            });
        });
        

    }


}