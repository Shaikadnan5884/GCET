package CNS;
import java.io.*;
import java.util.*;

public class SubstitutionW1b {
	public static void main(String[] args) {
		Scanner sc=new Scanner(System.in);
		char[] alph=new char[] {'a','b','c','d','e','f','g','h','i','j','c','l','m','n','o','p','q','r','s','t','u','v','w','x','y','z'};
		char[] subs=new char[] {'q','w','e','r','t','y','u','i','o','p','a','s','d','f','g','h','j','k','l','z','x','c','v','b','n','m'};
		String plaintext="attack";
		System.out.println("plain text:- "+plaintext);
		String ciphertext="";
		char[] chars = plaintext.toCharArray();
		for (char c : chars) {
			for(int i=0;i<26;i++) {
				if(c==alph[i]) {
					ciphertext+=subs[i];
				}
			}
		}
		System.out.println("cipher text:- "+ciphertext);
	}
}
