//Ceaser Ciper Week1 a
package CNS;
import java.io.*;
import java.util.*;

public class CeaserCiperW1a {
	public static int Ceaser(int p,int k) {
		int ans = Math.floorMod((p+k), 26);
		return ans;
	}
	public static void main(String[] args) {
		Scanner sc=new Scanner(System.in);
		char[] alph=new char[] {'a','b','c','d','e','f','g','h','i','j','c','l','m','n','o','p','q','r','s','t','u','v','w','x','y','z'};
		String plaintext="adnan";
		System.out.println("plain text:- "+plaintext);
		String ciphertext="";
		int k=3;
		char[] chars = plaintext.toCharArray();

		for (char c : chars) {
			for(int i=0;i<26;i++) {
				if(c==alph[i]) {
					int idx=Ceaser(i+1,k);
					ciphertext+=alph[idx];
				}
			}
		}
		System.out.println("cipher text:- "+ciphertext);
		
	}

}

